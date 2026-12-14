<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Jadwal extends Model
{
    protected $table = 'jadwal';

    protected $fillable = ['armada_id', 'pelabuhan_id', 'waktu_berangkat', 'waktu_tiba', 'dermaga', 'aktif'];

    protected function casts(): array
    {
        return ['aktif' => 'boolean'];
    }

    public function armada(): BelongsTo
    {
        return $this->belongsTo(Armada::class);
    }

    public function pelabuhan(): BelongsTo
    {
        return $this->belongsTo(Pelabuhan::class);
    }

    public function statusKeberangkatan(): HasMany
    {
        return $this->hasMany(StatusKeberangkatan::class);
    }

    public function pemesanan(): HasMany
    {
        return $this->hasMany(Pemesanan::class);
    }

    /** "07:30:00" -> "07:30" */
    public function jam(string $kolom): string
    {
        return substr((string) $this->{$kolom}, 0, 5);
    }

    public function durasiMenit(): int
    {
        [$h1, $m1] = array_map('intval', explode(':', $this->jam('waktu_berangkat')));
        [$h2, $m2] = array_map('intval', explode(':', $this->jam('waktu_tiba')));

        return ($h2 * 60 + $m2) - ($h1 * 60 + $m1);
    }
}
