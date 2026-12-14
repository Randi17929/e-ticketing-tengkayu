<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Penumpang extends Model
{
    protected $table = 'penumpang';

    protected $fillable = ['pemesanan_id', 'nama', 'nomor_kursi', 'naik_pada', 'naik_dicatat_oleh'];

    protected function casts(): array
    {
        return ['nomor_kursi' => 'integer', 'naik_pada' => 'datetime'];
    }

    public function pemesanan(): BelongsTo
    {
        return $this->belongsTo(Pemesanan::class);
    }

    /** Nomor kursi 1..n menjadi A1..A20, B1..B20, dst. */
    public static function labelKursi(int $nomor): string
    {
        return chr(65 + intdiv($nomor - 1, 20)).((($nomor - 1) % 20) + 1);
    }
}
