<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LogPemesanan extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'log_pemesanan';

    protected $fillable = ['pemesanan_id', 'aksi', 'keterangan', 'pengguna_id', 'created_at'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class);
    }
}
