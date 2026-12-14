<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Armada extends Model
{
    protected $table = 'armada';

    protected $fillable = ['nama', 'kapasitas', 'sumber_kapasitas', 'agen_id'];

    protected function casts(): array
    {
        return ['kapasitas' => 'integer'];
    }

    public function agen(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'agen_id');
    }

    public function jadwal(): HasMany
    {
        return $this->hasMany(Jadwal::class);
    }
}
