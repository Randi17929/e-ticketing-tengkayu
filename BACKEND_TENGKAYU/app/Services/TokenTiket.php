<?php

namespace App\Services;

use App\Models\Pemesanan;

/**
 * Isi QR code e-tiket: "TKY1.<kode booking>.<tanda tangan>".
 * Tanda tangan (HMAC dengan APP_KEY) membuat QR tidak bisa dipalsukan dengan mengetik kode lain.
 */
class TokenTiket
{
    public static function buat(Pemesanan $pemesanan): string
    {
        return 'TKY1.'.$pemesanan->kode_booking.'.'.self::tanda($pemesanan->kode_booking);
    }

    /** @return string|null kode booking jika token sah */
    public static function baca(string $token): ?string
    {
        $bagian = explode('.', trim($token));
        if (count($bagian) !== 3 || $bagian[0] !== 'TKY1') {
            return null;
        }

        return hash_equals(self::tanda($bagian[1]), $bagian[2]) ? $bagian[1] : null;
    }

    private static function tanda(string $kode): string
    {
        return substr(hash_hmac('sha256', 'tiket|'.$kode, (string) config('app.key')), 0, 20);
    }
}
