<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Armada;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\Penumpang;
use App\Models\StatusKeberangkatan;
use App\Services\LayananPemesanan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use Akses;

    public function __construct(private LayananPemesanan $layanan) {}

    public function ringkasan(Request $request): JsonResponse
    {
        LayananPemesanan::kedaluwarsakan();
        $saya = $request->user();
        $hariIni = now()->toDateString();
        $armada = $this->armadaDiizinkan($saya);
        $pesanan = fn () => $this->batasiPesanan(Pemesanan::query(), $saya);

        $data = [
            'peran' => $saya->peran,
            'hari_ini' => $hariIni,
            'perubahan_hari_ini' => StatusKeberangkatan::where('tanggal', $hariIni)
                ->when($armada !== null, fn ($q) => $q->whereHas('jadwal', fn ($j) => $j->whereIn('armada_id', $armada)))->count(),
        ];

        if ($saya->adalah('petugas', 'admin')) {
            $lunasHariIni = Pemesanan::where('tanggal', $hariIni)->where('status', 'lunas');
            $data['penumpang_hari_ini'] = (int) (clone $lunasHariIni)->sum('jumlah_penumpang');
            $data['sudah_naik_hari_ini'] = Penumpang::whereNotNull('naik_pada')
                ->whereHas('pemesanan', fn ($q) => $q->where('tanggal', $hariIni)->where('status', 'lunas'))->count();
            $data['keberangkatan_hari_ini'] = (int) (clone $lunasHariIni)->distinct()->count('jadwal_id');
        }

        if ($saya->adalah('admin', 'agen')) {
            $data['menunggu_verifikasi_online'] = $pesanan()->where('status', 'menunggu_verifikasi')->where('kanal', 'online')->count();
            $data['menunggu_konfirmasi_agen'] = $pesanan()->where('status', 'menunggu_verifikasi')->where('kanal', 'agen')->count();
            $data['menunggu_pembayaran'] = $pesanan()->where('status', 'menunggu_pembayaran')->count();
            $data['pesanan_hari_ini'] = $pesanan()->whereDate('created_at', $hariIni)->count();
            $data['pendapatan_bulan_ini'] = (int) $pesanan()->where('status', 'lunas')
                ->where('updated_at', '>=', now()->startOfMonth())->sum('total_harga');
            $data['antrean'] = $pesanan()->where('status', 'menunggu_verifikasi')->orderBy('updated_at')->limit(6)->get()
                ->map(fn ($p) => $this->layanan->ringkas($p));
        }

        if ($saya->adalah('admin')) {
            $data['jadwal_aktif'] = Jadwal::where('aktif', true)->count();
            $data['armada'] = Armada::count();
            $data['perlu_refund'] = Pemesanan::where('status_refund', 'perlu_refund')->count();
        }

        if ($saya->adalah('agen')) {
            $data['kapal_saya'] = $saya->armada()->orderBy('nama')->get(['id', 'nama', 'kapasitas']);
        }

        return response()->json(['data' => $data]);
    }
}
