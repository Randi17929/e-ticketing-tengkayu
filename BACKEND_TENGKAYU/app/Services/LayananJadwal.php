<?php

namespace App\Services;

use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\StatusKeberangkatan;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Menghitung ketersediaan jadwal pada tanggal tertentu:
 * sisa kursi, status (tersedia / penuh / ditutup / dibatalkan) dan perubahan keberangkatan.
 */
class LayananJadwal
{
    /** Waktu berangkat sebenarnya pada tanggal itu (memakai jam baru jika ditunda). */
    public static function waktuBerangkat(Jadwal $jadwal, string $tanggal, ?StatusKeberangkatan $status = null): Carbon
    {
        $jam = $status && $status->status === 'ditunda' && $status->jam_baru
            ? substr($status->jam_baru, 0, 5)
            : $jadwal->jam('waktu_berangkat');

        return Carbon::parse("{$tanggal} {$jam}:00");
    }

    public static function statusPada(int $jadwalId, string $tanggal): ?StatusKeberangkatan
    {
        return StatusKeberangkatan::where('jadwal_id', $jadwalId)->where('tanggal', $tanggal)->first();
    }

    /** Nomor kursi yang sudah dipakai pesanan aktif pada jadwal & tanggal itu. */
    public static function kursiTerpakai(int $jadwalId, string $tanggal, ?int $kecualiPemesananId = null): array
    {
        return Pemesanan::query()
            ->join('penumpang', 'penumpang.pemesanan_id', '=', 'pemesanan.id')
            ->where('pemesanan.jadwal_id', $jadwalId)
            ->where('pemesanan.tanggal', $tanggal)
            ->whereIn('pemesanan.status', Pemesanan::STATUS_AKTIF)
            ->when($kecualiPemesananId, fn ($q) => $q->where('pemesanan.id', '!=', $kecualiPemesananId))
            ->pluck('penumpang.nomor_kursi')
            ->map(fn ($n) => (int) $n)
            ->all();
    }

    /**
     * Daftar jadwal + ketersediaan.
     *
     * @param  array{pelabuhan_id?:int|null, jadwal_id?:int|null, armada_ids?:array|null, semua?:bool}  $filter
     */
    public function daftar(string $tanggal, array $filter = []): Collection
    {
        LayananPemesanan::kedaluwarsakan();

        $jadwal = Jadwal::query()
            ->with(['armada.agen', 'pelabuhan'])
            ->when(empty($filter['semua']), fn ($q) => $q->where('aktif', true)->whereHas('pelabuhan', fn ($p) => $p->where('aktif', true)))
            ->when($filter['pelabuhan_id'] ?? null, fn ($q, $id) => $q->where('pelabuhan_id', $id))
            ->when($filter['jadwal_id'] ?? null, fn ($q, $id) => $q->where('id', $id))
            ->when(isset($filter['armada_ids']), fn ($q) => $q->whereIn('armada_id', $filter['armada_ids']))
            ->orderBy('waktu_berangkat')
            ->get();

        $ids = $jadwal->pluck('id');
        $terpesan = Pemesanan::query()
            ->whereIn('jadwal_id', $ids)
            ->where('tanggal', $tanggal)
            ->whereIn('status', Pemesanan::STATUS_AKTIF)
            ->selectRaw('jadwal_id, SUM(jumlah_penumpang) AS total')
            ->groupBy('jadwal_id')
            ->pluck('total', 'jadwal_id');
        $status = StatusKeberangkatan::whereIn('jadwal_id', $ids)->where('tanggal', $tanggal)->get()->keyBy('jadwal_id');

        return $jadwal->map(fn (Jadwal $j) => $this->data($j, $tanggal, (int) ($terpesan[$j->id] ?? 0), $status[$j->id] ?? null))
            ->sortBy('berangkat_efektif')
            ->values();
    }

    public function data(Jadwal $j, string $tanggal, int $terpesan, ?StatusKeberangkatan $status): array
    {
        $kapasitas = $j->armada->kapasitas;
        $sisa = max(0, $kapasitas - $terpesan);
        $berangkat = self::waktuBerangkat($j, $tanggal, $status);
        $tutup = $berangkat->copy()->subMinutes(config('tengkayu.tutup_sebelum_berangkat_menit'));

        $statusJadwal = match (true) {
            $status?->status === 'dibatalkan' => 'dibatalkan',
            now()->gte($tutup) => 'ditutup',
            $sisa <= 0 => 'penuh',
            default => 'tersedia',
        };

        $agen = $j->armada->agen;

        return [
            'id' => $j->id,
            'armada_id' => $j->armada_id,
            'nama' => $j->armada->nama,
            'tujuan_id' => $j->pelabuhan_id,
            'tujuan' => $j->pelabuhan->nama,
            'tujuan_label' => $j->pelabuhan->label_tampil,
            'harga' => $j->pelabuhan->tarif,
            'berangkat' => $j->jam('waktu_berangkat'),
            'tiba' => $j->jam('waktu_tiba'),
            'berangkat_efektif' => $berangkat->format('H:i'),
            'durasi_menit' => $j->durasiMenit(),
            'dermaga' => $j->dermaga,
            'kapasitas' => $kapasitas,
            'sisa_kursi' => $sisa,
            'status' => $statusJadwal,
            'keberangkatan' => $status ? [
                'id' => $status->id,
                'status' => $status->status,
                'jam_baru' => $status->jam_baru ? substr($status->jam_baru, 0, 5) : null,
                'alasan' => $status->alasan,
            ] : null,
            'agen' => $agen ? ['nama' => $agen->nama, 'no_hp' => $agen->no_hp] : null,
            'aktif' => $j->aktif,
        ];
    }

    /** Ringkasan per tujuan untuk halaman Info Jadwal & Tarif dan dropdown pencarian. */
    public function ringkasanTujuan(bool $semua = false): Collection
    {
        $jadwal = Jadwal::where('aktif', true)->orderBy('waktu_berangkat')->get()->groupBy('pelabuhan_id');

        return \App\Models\Pelabuhan::query()
            ->when(! $semua, fn ($q) => $q->where('aktif', true))
            ->orderBy('tarif')->orderBy('nama')
            ->get()
            ->map(function ($p) use ($jadwal) {
                $daftar = $jadwal[$p->id] ?? collect();
                $durasi = $daftar->map(fn (Jadwal $j) => $j->durasiMenit())->sort()->values();

                return [
                    'id' => $p->id,
                    'nama' => $p->nama,
                    'label' => $p->label_tampil,
                    'label_asli' => $p->label,
                    'tarif' => $p->tarif,
                    'aktif' => $p->aktif,
                    'jumlah_jadwal' => $daftar->count(),
                    'jam' => $daftar->map(fn (Jadwal $j) => $j->jam('waktu_berangkat'))->unique()->values(),
                    // median: satu data janggal tidak merusak perkiraan lama perjalanan
                    'durasi_menit' => $durasi->isEmpty() ? null : $durasi[intdiv($durasi->count(), 2)],
                ];
            });
    }
}
