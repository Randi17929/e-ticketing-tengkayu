<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Memverifikasi token Google reCAPTCHA v2 sebelum menerima pengiriman transaksi pembayaran.
 * Jika kunci belum diisi di .env (mis. saat uji otomatis), pemeriksaan dilewati agar alur tetap berjalan.
 */
class VerifikasiRecaptcha
{
    private const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

    public function aktif(): bool
    {
        return ! empty(config('tengkayu.recaptcha_site_key')) && ! empty(config('tengkayu.recaptcha_secret_key'));
    }

    public function verifikasi(?string $token, ?string $ip = null): void
    {
        if (! $this->aktif()) {
            return;
        }

        if (! $token) {
            throw ValidationException::withMessages([
                'recaptcha_token' => 'Centang kotak "Saya bukan robot" terlebih dahulu.',
            ]);
        }

        try {
            $payload = [
                'secret' => config('tengkayu.recaptcha_secret_key'),
                'response' => $token,
            ];
            if ($ip) {
                $payload['remoteip'] = $ip;
            }

            $res = Http::asForm()->timeout(8)->post(self::VERIFY_URL, $payload);
            $sukses = (bool) ($res->json('success') ?? false);
        } catch (Throwable $e) {
            report($e);
            $sukses = false;
        }

        if (! $sukses) {
            throw ValidationException::withMessages([
                'recaptcha_token' => 'Verifikasi reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang "Saya bukan robot".',
            ]);
        }
    }
}
