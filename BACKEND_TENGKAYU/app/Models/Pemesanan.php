<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pemesanan extends Model
{
    /** Status yang masih memegang kursi. */
    public const STATUS_AKTIF = ['menunggu_pembayaran', 'menunggu_verifikasi', 'lunas', 'ditolak'];

    public const LABEL_STATUS = [
        'menunggu_pembayaran' => 'Menunggu Pembayaran',
        'menunggu_verifikasi' => 'Menunggu Verifikasi',
        'lunas' => 'Lunas · Terverifikasi',
        'ditolak' => 'Bukti Ditolak',
        'kedaluwarsa' => 'Kedaluwarsa',
        'dibatalkan' => 'Dibatalkan',
    ];

    protected $table = 'pemesanan';

    protected $fillable = [
        'kode_booking', 'jadwal_id', 'tanggal', 'kanal', 'pengguna_id', 'dibuat_oleh',
        'nama_pemesan', 'email', 'no_hp', 'jumlah_penumpang', 'jumlah_bayi',
        'harga_satuan', 'total_harga', 'catatan', 'status', 'status_refund', 'batas_bayar',
    ];

    protected function casts(): array
    {
        return [
            'batas_bayar' => 'datetime',
            'jumlah_penumpang' => 'integer',
            'jumlah_bayi' => 'integer',
            'harga_satuan' => 'integer',
            'total_harga' => 'integer',
        ];
    }

    public function jadwal(): BelongsTo
    {
        return $this->belongsTo(Jadwal::class);
    }

    public function pemilik(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'pengguna_id');
    }

    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'dibuat_oleh');
    }

    public function penumpang(): HasMany
    {
        return $this->hasMany(Penumpang::class)->orderBy('id');
    }

    public function pembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class)->orderBy('id');
    }

    public function log(): HasMany
    {
        return $this->hasMany(LogPemesanan::class)->orderBy('id');
    }

    public function catat(string $aksi, ?string $keterangan = null, ?int $penggunaId = null): void
    {
        $this->log()->create([
            'aksi' => $aksi,
            'keterangan' => $keterangan,
            'pengguna_id' => $penggunaId,
            'created_at' => now(),
        ]);
    }
}
