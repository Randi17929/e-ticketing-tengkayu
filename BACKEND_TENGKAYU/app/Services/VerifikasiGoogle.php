<?php

namespace App\Services;

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Memverifikasi ID token dari tombol "Masuk dengan Google" (Google Identity Services).
 * Token diperiksa di server: tanda tangan (kunci publik Google), penerbit, Client ID, dan masa berlaku.
 */
class VerifikasiGoogle
{
    private const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

    private const PENERBIT = ['accounts.google.com', 'https://accounts.google.com'];

    /** @return array{sub:string, email:string, nama:string, foto:?string} */
    public function verifikasi(string $idToken): array
    {
        $clientId = config('tengkayu.google_client_id');
        if (! $clientId) {
            abort(503, 'Login Google belum dikonfigurasi. Isi GOOGLE_CLIENT_ID di file .env backend.');
        }

        try {
            JWT::$leeway = 60;
            $kunci = JWK::parseKeySet($this->kunciPublik());
            $data = (array) JWT::decode($idToken, $kunci);
        } catch (Throwable $e) {
            report($e);
            throw ValidationException::withMessages(['credential' => 'Token Google tidak valid atau sudah kedaluwarsa. Silakan coba masuk lagi.']);
        }

        $sah = in_array($data['iss'] ?? '', self::PENERBIT, true)
            && ($data['aud'] ?? '') === $clientId
            && ! empty($data['sub'])
            && ! empty($data['email'])
            && filter_var($data['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);

        if (! $sah) {
            throw ValidationException::withMessages(['credential' => 'Akun Google tidak dapat diverifikasi.']);
        }

        return [
            'sub' => (string) $data['sub'],
            'email' => strtolower((string) $data['email']),
            'nama' => (string) ($data['name'] ?? $data['email']),
            'foto' => $data['picture'] ?? null,
        ];
    }

    private function kunciPublik(): array
    {
        return Cache::remember('google_jwks', now()->addHours(6), function () {
            return Http::timeout(10)->get(self::JWKS_URL)->throw()->json();
        });
    }
}
