<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Pengguna extends Authenticatable
{
    use Notifiable;

    public const PERAN_STAF = ['admin', 'agen', 'petugas'];

    protected $table = 'pengguna';

    protected $attributes = ['peran' => 'penumpang', 'aktif' => true];

    protected $fillable = [
        'nama', 'email', 'google_id', 'avatar_url', 'username', 'password',
        'no_hp', 'peran', 'aktif', 'terakhir_login',
    ];

    protected $hidden = ['password', 'remember_token', 'google_id'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'aktif' => 'boolean',
            'terakhir_login' => 'datetime',
        ];
    }

    public function adalah(string ...$peran): bool
    {
        return in_array($this->peran, $peran, true);
    }

    public function staf(): bool
    {
        return $this->adalah(...self::PERAN_STAF);
    }

    /** Armada yang dipegang Agen Mitra. */
    public function armada(): HasMany
    {
        return $this->hasMany(Armada::class, 'agen_id');
    }

    public function pemesanan(): HasMany
    {
        return $this->hasMany(Pemesanan::class, 'pengguna_id');
    }

    /** Email akun login uji (lokal) untuk nama tertentu. */
    public static function emailUji(string $nama): string
    {
        return 'uji.'.substr(md5(strtolower(trim($nama))), 0, 8).'@lokal.test';
    }

    /** Data akun yang aman dikirim ke front-end. */
    public function profil(): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'email' => $this->email,
            'username' => $this->username,
            'avatar_url' => $this->avatar_url,
            'no_hp' => $this->no_hp,
            'peran' => $this->peran,
        ];
    }
}
