<?php

namespace App\Http\Controllers\Api\Staf;

use App\Models\Pemesanan;
use App\Models\Pengguna;
use Illuminate\Database\Eloquent\Builder;

/** Pembatasan data: Agen Mitra hanya melihat data kapal yang dipegangnya. */
trait Akses
{
    /** null = semua armada (admin/petugas) */
    protected function armadaDiizinkan(Pengguna $p): ?array
    {
        return $p->adalah('agen') ? $p->armada()->pluck('id')->all() : null;
    }

    protected function batasiPesanan(Builder $q, Pengguna $p): Builder
    {
        $armada = $this->armadaDiizinkan($p);

        return $armada === null ? $q : $q->whereHas('jadwal', fn ($j) => $j->whereIn('armada_id', $armada));
    }

    protected function pastikanBolehLihat(Pemesanan $pemesanan, Pengguna $p): void
    {
        $armada = $this->armadaDiizinkan($p);
        if ($armada !== null && ! in_array($pemesanan->jadwal->armada_id, $armada, true)) {
            abort(403, 'Pesanan ini bukan untuk kapal yang Anda pegang.');
        }
    }
}
