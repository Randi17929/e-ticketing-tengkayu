<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jadwal;
use App\Services\LayananJadwal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Data yang boleh dilihat siapa saja tanpa login. */
class PublikController extends Controller
{
    public function __construct(private LayananJadwal $jadwal) {}

    /** Pengaturan yang dibutuhkan front-end (aturan, kontak, login). */
    public function info(): JsonResponse
    {
        return response()->json(['data' => [
            'hari_ini' => now()->toDateString(),
            'batas_hari_online' => config('tengkayu.batas_hari_online'),
            'batas_bayar_online_menit' => config('tengkayu.batas_bayar_online_menit'),
            'tutup_sebelum_berangkat_menit' => config('tengkayu.tutup_sebelum_berangkat_menit'),
            'maks_penumpang' => config('tengkayu.maks_penumpang'),
            'rekening' => config('tengkayu.rekening'),
            'kontak_cs' => config('tengkayu.kontak_cs'),
            'google_client_id' => config('tengkayu.google_client_id') ?: null,
            'recaptcha_site_key' => config('tengkayu.recaptcha_site_key') ?: null,
            'login_uji' => config('tengkayu.login_uji'),
        ]]);
    }

    public function pelabuhan(): JsonResponse
    {
        return response()->json(['data' => $this->jadwal->ringkasanTujuan()]);
    }

    public function jadwal(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tujuan' => ['nullable', 'integer'],
            'tanggal' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $tanggal = $data['tanggal'] ?? now()->toDateString();

        return response()->json(['data' => [
            'tanggal' => $tanggal,
            'jadwal' => $this->jadwal->daftar($tanggal, ['pelabuhan_id' => $data['tujuan'] ?? null]),
        ]]);
    }

    public function jadwalDetail(Request $request, Jadwal $jadwal): JsonResponse
    {
        $data = $request->validate(['tanggal' => ['nullable', 'date_format:Y-m-d']]);
        $tanggal = $data['tanggal'] ?? now()->toDateString();
        $hasil = $this->jadwal->daftar($tanggal, ['jadwal_id' => $jadwal->id])->first();
        abort_if(! $hasil, 404, 'Jadwal tidak ditemukan atau sudah tidak aktif.');

        return response()->json(['data' => $hasil]);
    }
}
