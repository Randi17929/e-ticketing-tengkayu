<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StatusKeberangkatan extends Model
{
    protected $table = 'status_keberangkatan';

    protected $fillable = ['jadwal_id', 'tanggal', 'status', 'jam_baru', 'alasan', 'dibuat_oleh'];

    protected function casts(): array
    {
        // tanggal disimpan sebagai teks YYYY-MM-DD agar konsisten di MySQL maupun SQLite (pengujian)
        return [];
    }

    public function jadwal(): BelongsTo
    {
        return $this->belongsTo(Jadwal::class);
    }

    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'dibuat_oleh');
    }
}
