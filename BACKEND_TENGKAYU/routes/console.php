<?php

use App\Models\Pengguna;
use App\Services\LayananPemesanan;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// Pesanan yang lewat batas bayar dilepas kursinya. Di hosting, jalankan scheduler lewat cron:
// * * * * * php /path/BACKEND_TENGKAYU/artisan schedule:run
Schedule::call(fn () => LayananPemesanan::kedaluwarsakan())->everyMinute()->name('kedaluwarsakan-pesanan');

Artisan::command('pesanan:kedaluwarsa', function () {
    $this->info(LayananPemesanan::kedaluwarsakan().' pesanan dijadikan kedaluwarsa.');
})->purpose('Melepas kursi pesanan yang lewat batas bayar');

// Membuat akun admin pertama di server (tanpa data demo)
Artisan::command('admin:buat {username} {nama}', function (string $username, string $nama) {
    $password = $this->secret('Password admin (min. 8 karakter)');
    if (strlen((string) $password) < 8) {
        $this->error('Password minimal 8 karakter.');

        return 1;
    }
    Pengguna::updateOrCreate(['username' => $username], ['nama' => $nama, 'password' => $password, 'peran' => 'admin', 'aktif' => true]);
    $this->info("Akun admin '{$username}' siap dipakai.");
})->purpose('Membuat / mengganti password akun admin');
