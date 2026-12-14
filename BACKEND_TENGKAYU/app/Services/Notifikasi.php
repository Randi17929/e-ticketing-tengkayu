<?php

namespace App\Services;

use App\Mail\PemberitahuanPesanan;
use App\Models\Pemesanan;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Mengirim email ke pemesan. Kegagalan email tidak boleh menggagalkan pemesanan,
 * jadi error hanya dicatat ke log.
 * Di lokal (MAIL_MAILER=log) email ditulis ke storage/logs/laravel.log.
 */
class Notifikasi
{
    public function kirim(Pemesanan $pemesanan, string $jenis, array $tambahan = []): void
    {
        if (! $pemesanan->email) {
            return;   // booking agen tanpa email: e-tiket dicetak oleh agen
        }
        try {
            Mail::to($pemesanan->email)->send(new PemberitahuanPesanan($pemesanan->fresh(['jadwal.armada', 'jadwal.pelabuhan', 'penumpang', 'pembayaran']), $jenis, $tambahan));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
