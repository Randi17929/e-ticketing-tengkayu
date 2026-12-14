<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Services\LayananPemesanan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PesananStafController extends Controller
{
    use Akses;

    public function __construct(private LayananPemesanan $layanan) {}

    public function index(Request $request): JsonResponse
    {
        LayananPemesanan::kedaluwarsakan();
        $f = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:'.implode(',', array_keys(Pemesanan::LABEL_STATUS))],
            'kanal' => ['nullable', 'in:online,agen'],
            'tanggal' => ['nullable', 'date_format:Y-m-d'],
            'pelabuhan_id' => ['nullable', 'integer'],
            'refund' => ['nullable', 'in:perlu_refund,sudah_refund'],
        ]);

        $daftar = $this->batasiPesanan(Pemesanan::query(), $request->user())
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($f['kanal'] ?? null, fn ($q, $v) => $q->where('kanal', $v))
            ->when($f['tanggal'] ?? null, fn ($q, $v) => $q->where('tanggal', $v))
            ->when($f['refund'] ?? null, fn ($q, $v) => $q->where('status_refund', $v))
            ->when($f['pelabuhan_id'] ?? null, fn ($q, $v) => $q->whereHas('jadwal', fn ($j) => $j->where('pelabuhan_id', $v)))
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('kode_booking', 'like', "%{$v}%")
                ->orWhere('nama_pemesan', 'like', "%{$v}%")->orWhere('email', 'like', "%{$v}%")->orWhere('no_hp', 'like', "%{$v}%")))
            ->with(['jadwal.armada', 'jadwal.pelabuhan'])
            ->latest('id')->limit(300)->get();

        return response()->json(['data' => $daftar->map(fn ($p) => $this->layanan->ringkas($p))]);
    }

    public function show(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        LayananPemesanan::kedaluwarsakan();
        $this->pastikanBolehLihat($pemesanan, $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan->refresh(), true)]);
    }

    /** Booking manual oleh Agen Mitra / admin (penumpang datang langsung atau > 7 hari). */
    public function store(Request $request): JsonResponse
    {
        $data = LayananPemesanan::validasiInputPesanan($request);
        $pemesanan = $this->layanan->buat($data, $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)], 201);
    }

    /** Agen mengunggah bukti setoran uang tiket, lalu admin mengonfirmasi. */
    public function bukti(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        $this->pastikanBolehLihat($pemesanan, $request->user());
        abort_if($pemesanan->kanal !== 'agen', 409, 'Bukti setoran hanya untuk booking lewat agen.');
        $data = $request->validate([
            'bukti' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:'.config('tengkayu.maks_ukuran_bukti_kb')],
        ]);
        $pemesanan = $this->layanan->unggahBukti($pemesanan, $data['bukti'], 'setoran_agen', $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)], 201);
    }

    public function fileBukti(Request $request, Pembayaran $pembayaran): StreamedResponse
    {
        $this->pastikanBolehLihat($pembayaran->pemesanan, $request->user());
        abort_unless(Storage::disk('local')->exists($pembayaran->file_bukti), 404, 'File bukti tidak ada di server.');

        return Storage::disk('local')->response($pembayaran->file_bukti, $pembayaran->nama_file_asli, [
            'Content-Type' => $pembayaran->mime,
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ], 'inline');
    }

    /* ----------------------- khusus admin ----------------------- */

    public function verifikasi(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        $data = $request->validate([
            'aksi' => ['required', 'in:setujui,tolak'],
            'alasan' => ['required_if:aksi,tolak', 'nullable', 'string', 'min:5', 'max:200'],
        ], ['alasan.required_if' => 'Tuliskan alasan penolakan agar pemesan tahu apa yang harus diperbaiki.']);
        $pemesanan = $this->layanan->verifikasi($pemesanan, $data['aksi'], $data['alasan'] ?? null, $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)]);
    }

    public function pindah(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        $data = $request->validate([
            'jadwal_id' => ['required', 'integer', 'exists:jadwal,id'],
            'tanggal' => ['required', 'date_format:Y-m-d'],
        ]);
        $pemesanan = $this->layanan->pindah($pemesanan, (int) $data['jadwal_id'], $data['tanggal'], $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)]);
    }

    public function batal(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        $data = $request->validate([
            'alasan' => ['required', 'string', 'min:5', 'max:200'],
            'status_refund' => ['required', 'in:perlu_refund,sudah_refund'],
        ]);
        $pemesanan = $this->layanan->batalkanOlehAdmin($pemesanan, $data['status_refund'], $data['alasan'], $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)]);
    }

    public function refund(Request $request, Pemesanan $pemesanan): JsonResponse
    {
        $data = $request->validate(['status_refund' => ['required', 'in:perlu_refund,sudah_refund']]);
        $pemesanan = $this->layanan->ubahStatusRefund($pemesanan, $data['status_refund'], $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan, true)]);
    }
}
