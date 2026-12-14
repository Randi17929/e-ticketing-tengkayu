<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\StatusKeberangkatan;
use App\Services\LayananJadwal;
use App\Services\Notifikasi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/** Status keberangkatan per tanggal: Ditunda / Dibatalkan (mis. karena cuaca). */
class KeberangkatanController extends Controller
{
    use Akses;

    public function __construct(private LayananJadwal $jadwal, private Notifikasi $notifikasi) {}

    /** Jadwal + ketersediaan pada satu tanggal (dipakai juga oleh booking manual). */
    public function index(Request $request): JsonResponse
    {
        $f = $request->validate([
            'tanggal' => ['nullable', 'date_format:Y-m-d'],
            'pelabuhan_id' => ['nullable', 'integer'],
        ]);
        $tanggal = $f['tanggal'] ?? now()->toDateString();
        $daftar = $this->jadwal->daftar($tanggal, [
            'pelabuhan_id' => $f['pelabuhan_id'] ?? null,
            'armada_ids' => $this->armadaDiizinkan($request->user()),
        ]);

        $jumlah = Pemesanan::whereIn('jadwal_id', $daftar->pluck('id'))->where('tanggal', $tanggal)
            ->whereIn('status', Pemesanan::STATUS_AKTIF)->selectRaw('jadwal_id, COUNT(*) AS n')
            ->groupBy('jadwal_id')->pluck('n', 'jadwal_id');

        return response()->json(['data' => [
            'tanggal' => $tanggal,
            'jadwal' => $daftar->map(fn ($j) => $j + ['jumlah_pesanan' => (int) ($jumlah[$j['id']] ?? 0)]),
        ]]);
    }

    public function simpan(Request $request): JsonResponse
    {
        $data = $request->validate([
            'jadwal_id' => ['required', 'integer', 'exists:jadwal,id'],
            'tanggal' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'status' => ['required', 'in:ditunda,dibatalkan'],
            'jam_baru' => ['required_if:status,ditunda', 'nullable', 'date_format:H:i'],
            'alasan' => ['required', 'string', 'min:5', 'max:200'],
        ], ['jam_baru.required_if' => 'Isi jam keberangkatan yang baru.']);

        $jadwal = Jadwal::with('armada')->findOrFail($data['jadwal_id']);
        $armada = $this->armadaDiizinkan($request->user());
        abort_if($armada !== null && ! in_array($jadwal->armada_id, $armada, true), 403, 'Anda hanya bisa mengubah keberangkatan kapal yang Anda pegang.');
        if ($data['status'] === 'ditunda' && $data['jam_baru'] <= $jadwal->jam('waktu_berangkat')) {
            return response()->json(['message' => 'Jam baru harus setelah jam berangkat semula.', 'errors' => ['jam_baru' => ['Jam baru harus setelah '.$jadwal->jam('waktu_berangkat').'.']]], 422);
        }

        $status = StatusKeberangkatan::updateOrCreate(
            ['jadwal_id' => $jadwal->id, 'tanggal' => $data['tanggal']],
            ['status' => $data['status'], 'jam_baru' => $data['status'] === 'ditunda' ? $data['jam_baru'].':00' : null,
                'alasan' => $data['alasan'], 'dibuat_oleh' => $request->user()->id],
        );

        $tgl = Carbon::parse($data['tanggal'])->format('d/m/Y');
        $pesan = $data['status'] === 'ditunda'
            ? "Keberangkatan {$jadwal->armada->nama} tanggal {$tgl} ditunda dari pukul {$jadwal->jam('waktu_berangkat')} menjadi {$data['jam_baru']} WITA. Alasan: {$data['alasan']}."
            : "Keberangkatan {$jadwal->armada->nama} tanggal {$tgl} pukul {$jadwal->jam('waktu_berangkat')} DIBATALKAN. Alasan: {$data['alasan']}. Tiket Anda dapat dipindah ke jadwal lain tanpa biaya atau dananya dikembalikan; petugas kami akan menghubungi Anda.";
        $terdampak = $this->beritahu($jadwal->id, $data['tanggal'], $pesan, $request->user()->id);

        return response()->json(['data' => ['id' => $status->id, 'pesanan_terdampak' => $terdampak]], 201);
    }

    public function hapus(Request $request, StatusKeberangkatan $status): JsonResponse
    {
        $status->load('jadwal.armada');
        $armada = $this->armadaDiizinkan($request->user());
        abort_if($armada !== null && ! in_array($status->jadwal->armada_id, $armada, true), 403, 'Bukan kapal Anda.');

        $tgl = Carbon::parse($status->tanggal)->format('d/m/Y');
        $pesan = "Keberangkatan {$status->jadwal->armada->nama} tanggal {$tgl} kembali sesuai jadwal semula, pukul {$status->jadwal->jam('waktu_berangkat')} WITA.";
        $status->delete();
        $terdampak = $this->beritahu($status->jadwal_id, $status->tanggal, $pesan, $request->user()->id);

        return response()->json(['data' => ['pesanan_terdampak' => $terdampak]]);
    }

    private function beritahu(int $jadwalId, string $tanggal, string $pesan, int $olehId): int
    {
        $daftar = Pemesanan::where('jadwal_id', $jadwalId)->where('tanggal', $tanggal)
            ->whereIn('status', Pemesanan::STATUS_AKTIF)->get();
        foreach ($daftar as $p) {
            $p->catat('keberangkatan', $pesan, $olehId);
            $this->notifikasi->kirim($p, 'keberangkatan', ['pesan' => $pesan]);
        }

        return $daftar->count();
    }
}
