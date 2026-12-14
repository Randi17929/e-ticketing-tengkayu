<?php

/*
|--------------------------------------------------------------------------
| Aturan bisnis E-Ticketing Speedboat Pelabuhan Tengkayu
|--------------------------------------------------------------------------
| Semua angka aturan dikumpulkan di sini agar mudah diubah tanpa menyentuh kode.
*/

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    // Pemesanan online oleh penumpang: hari ini s.d. H+7
    'batas_hari_online' => 7,
    // Booking manual oleh agen/admin: hari ini s.d. H+30
    'batas_hari_agen' => 30,
    // Pemesanan ditutup sekian menit sebelum kapal berangkat
    'tutup_sebelum_berangkat_menit' => 60,
    // Waktu untuk mengunggah bukti bayar (online)
    'batas_bayar_online_menit' => 15,
    // Waktu kursi ditahan untuk booking agen yang menunggu konfirmasi admin
    'batas_konfirmasi_agen_jam' => 24,
    // Batas bayar paling lambat sekian menit sebelum berangkat
    'batas_bayar_sebelum_berangkat_menit' => 30,
    'maks_penumpang' => 10,
    'maks_ukuran_bukti_kb' => 2048,

    // Data tampilan (dummy, ganti sebelum dipublikasikan)
    'rekening' => [
        'bank' => 'Bank Contoh',
        'nomor' => '1234 5678 90',
        'atas_nama' => 'E-Ticketing Tengkayu',
    ],
    'kontak_cs' => [
        'whatsapp' => '0812-0000-1234',
        'telepon' => '(0551) 000-123',
        'email' => 'cs@eticketing-tengkayu.id',
    ],

    // Login dengan Google (Client ID dari Google Cloud Console)
    'google_client_id' => env('GOOGLE_CLIENT_ID', ''),

    // Google reCAPTCHA v2 untuk mencegah spam saat mengirim bukti pembayaran
    'recaptcha_site_key' => env('RECAPTCHA_SITE_KEY', ''),
    'recaptcha_secret_key' => env('RECAPTCHA_SECRET_KEY', ''),

    // Login uji untuk pengembangan lokal. Selalu mati jika APP_ENV=production.
    'login_uji' => (bool) env('LOGIN_UJI', false) && env('APP_ENV') !== 'production',
];
