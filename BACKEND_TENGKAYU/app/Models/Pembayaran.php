<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    protected $fillable = [
        'pemesanan_id', 'metode', 'file_bukti', 'nama_file_asli', 'ukuran_file', 'mime',
        'status', 'alasan_tolak', 'diunggah_oleh', 'diverifikasi_pada', 'diverifikasi_oleh',
    ];

    protected function casts(): array
    {
        return ['diverifikasi_pada' => 'datetime', 'ukuran_file' => 'integer'];
    }

    public function pemesanan(): BelongsTo
    {
        return $this->belongsTo(Pemesanan::class);
    }
}
