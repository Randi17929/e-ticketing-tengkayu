<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\Penumpang;
use App\Services\LayananJadwal;
use App\Services\LayananPemesanan;
use App\Services\TokenTiket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/** Scan QR saat boarding + manifes penumpang (Petugas, admin sebagai cadangan). */
class BoardingController extends Controller
{
    public function __construct(private LayananPemesanan $layanan) {}

    public function periksa(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required_without:kode', 'nullable', 'string', 'max:120'],
            'kode' => ['required_without:token', 'nullable', 'string', 'max:20'],
        ], ['token.required_without' => 'Scan QR atau ketik kode booking.']);

        $kode = isset($data['token']) && $data['token'] !== '' ? TokenTiket::baca($data['token']) : strtoupper(trim((string) $data['kode']));
        abort_if(! $kode, 422, 'QR code tidak dikenali atau bukan e-tiket E-Ticketing Tengkayu.');

        $p = Pemesanan::where('kode_booking', $kode)->first();
        abort_if(! $p, 404, "Kode booking {$kode} tidak ditemukan.");

        $peringatan = [];
        if ($p->status !== 'lunas') {
            abort(409, "Tiket {$kode} belum bisa dipakai boarding (status: ".Pemesanan::LABEL_STATUS[$p->status].').');
        }
        if ($p->tanggal !== now()->toDateString()) {
            $peringatan[] = 'Tiket ini untuk tanggal '.Carbon::parse($p->tanggal)->format('d/m/Y').', bukan hari ini.';
        }
        $status = LayananJadwal::statusPada($p->jadwal_id, $p->tanggal);
        if ($status?->status === 'dibatalkan') {
            $peringatan[] = 'Keberangkatan ini DIBATALKAN: '.$status->alasan;
        }
        if (empty($data['token'])) {
            $peringatan[] = 'Diperiksa dengan kode manual: cocokkan nama penumpang dengan KTP.';
        }

        return response()->json(['data' => [
            'pesanan' => $this->layanan->data($p, true),
            'peringatan' => $peringatan,
            'semua_sudah_naik' => $p->penumpang()->whereNull('naik_pada')->doesntExist(),
        ]]);
    }

    public function naik(Request $request): JsonResponse
    {
        $data = $request->validate([
            'pemesanan_id' => ['required', 'integer', 'exists:pemesanan,id'],
            'penumpang_ids' => ['required', 'array', 'min:1'],
            'penumpang_ids.*' => ['integer'],
        ]);
        $p = Pemesanan::findOrFail($data['pemesanan_id']);
        abort_if($p->status !== 'lunas', 409, 'Tiket belum lunas.');
        abort_if($p->tanggal !== now()->toDateString(), 409, 'Boarding hanya untuk tiket keberangkatan hari ini.');
        abort_if(LayananJadwal::statusPada($p->jadwal_id, $p->tanggal)?->status === 'dibatalkan', 409, 'Keberangkatan ini dibatalkan.');

        $belum = Penumpang::where('pemesanan_id', $p->id)->whereIn('id', $data['penumpang_ids'])->whereNull('naik_pada')->get();
        abort_if($belum->isEmpty(), 409, 'Penumpang ini sudah tercatat naik. Scan kedua ditolak.');

        foreach ($belum as $orang) {
            $orang->update(['naik_pada' => now(), 'naik_dicatat_oleh' => $request->user()->id]);
        }
        $p->catat('boarding', $belum->pluck('nama')->join(', ').' naik kapal.', $request->user()->id);

        return response()->json(['data' => ['dicatat' => $belum->count(), 'pesanan' => $this->layanan->data($p->refresh(), true)]]);
    }

    /** Daftar penumpang lunas per keberangkatan pada satu tanggal. */
    public function manifes(Request $request): JsonResponse
    {
        $f = $request->validate(['tanggal' => ['nullable', 'date_format:Y-m-d']]);
        $tanggal = $f['tanggal'] ?? now()->toDateString();

        $pesanan = Pemesanan::with('penumpang')->where('tanggal', $tanggal)->where('status', 'lunas')->get()->groupBy('jadwal_id');
        $jadwal = Jadwal::with(['armada', 'pelabuhan'])->whereIn('id', $pesanan->keys())->get();

        $hasil = $jadwal->map(function (Jadwal $j) use ($pesanan, $tanggal) {
            $status = LayananJadwal::statusPada($j->id, $tanggal);
            $orang = $pesanan[$j->id]->flatMap(fn ($p) => $p->penumpang->map(fn ($x) => [
                'id' => $x->id,
                'nama' => $x->nama,
                'kursi' => Penumpang::labelKursi($x->nomor_kursi),
                'kode_booking' => $p->kode_booking,
                'bayi' => $p->jumlah_bayi,
                'naik_pada' => $x->naik_pada?->format('H:i'),
            ]))->sortBy('kursi', SORT_NATURAL)->values();

            return [
                'jadwal_id' => $j->id,
                'kapal' => $j->armada->nama,
                'tujuan_label' => $j->pelabuhan->label_tampil,
                'berangkat' => LayananJadwal::waktuBerangkat($j, $tanggal, $status)->format('H:i'),
                'dermaga' => $j->dermaga,
                'status' => $status?->status,
                'total' => $orang->count(),
                'sudah_naik' => $orang->whereNotNull('naik_pada')->count(),
                'penumpang' => $orang,
            ];
        })->sortBy('berangkat')->values();

        return response()->json(['data' => ['tanggal' => $tanggal, 'keberangkatan' => $hasil]]);
    }
}
