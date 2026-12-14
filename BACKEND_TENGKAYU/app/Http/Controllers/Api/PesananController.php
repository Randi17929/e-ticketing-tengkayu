<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pemesanan;
use App\Services\LayananPemesanan;
use App\Services\VerifikasiRecaptcha;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Pesanan milik penumpang yang sedang login. */
class PesananController extends Controller
{
    public function __construct(
        private LayananPemesanan $layanan,
        private VerifikasiRecaptcha $recaptcha,
    ) {}

    public function index(Request $request): JsonResponse
    {
        LayananPemesanan::kedaluwarsakan();
        $daftar = Pemesanan::where('pengguna_id', $request->user()->id)->latest('id')->limit(100)->get();

        return response()->json(['data' => $daftar->map(fn ($p) => $this->layanan->ringkas($p))]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = LayananPemesanan::validasiInputPesanan($request, wajibSetuju: true);
        $pemesanan = $this->layanan->buat($data, $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan)], 201);
    }

    public function show(Request $request, string $kode): JsonResponse
    {
        LayananPemesanan::kedaluwarsakan();

        return response()->json(['data' => $this->layanan->data($this->milik($request, $kode))]);
    }

    public function bukti(Request $request, string $kode): JsonResponse
    {
        $pemesanan = $this->milik($request, $kode);
        $data = $request->validate([
            'metode' => ['required', 'in:transfer,qris'],
            'bukti' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:'.config('tengkayu.maks_ukuran_bukti_kb')],
            'recaptcha_token' => ['nullable', 'string', 'max:4096'],
        ]);

        $this->recaptcha->verifikasi($data['recaptcha_token'] ?? null, $request->ip());

        $pemesanan = $this->layanan->unggahBukti($pemesanan, $data['bukti'], $data['metode'], $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan)], 201);
    }

    public function batal(Request $request, string $kode): JsonResponse
    {
        $pemesanan = $this->layanan->batalkanOlehPenumpang($this->milik($request, $kode), $request->user());

        return response()->json(['data' => $this->layanan->data($pemesanan)]);
    }

    private function milik(Request $request, string $kode): Pemesanan
    {
        $pemesanan = Pemesanan::where('kode_booking', strtoupper($kode))->where('pengguna_id', $request->user()->id)->first();
        abort_if(! $pemesanan, 404, 'Pesanan tidak ditemukan di akun Anda.');

        return $pemesanan;
    }
}
