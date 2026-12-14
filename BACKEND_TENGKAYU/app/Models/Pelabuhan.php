<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pelabuhan extends Model
{
    protected $table = 'pelabuhan';

    protected $fillable = ['nama', 'label', 'tarif', 'aktif'];

    protected function casts(): array
    {
        return ['tarif' => 'integer', 'aktif' => 'boolean'];
    }

    public function jadwal(): HasMany
    {
        return $this->hasMany(Jadwal::class);
    }

    public function getLabelTampilAttribute(): string
    {
        return $this->label ?: $this->nama;
    }
}
