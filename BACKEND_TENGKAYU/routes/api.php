<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PesananController;
use App\Http\Controllers\Api\PublikController;
use App\Http\Controllers\Api\Staf\BoardingController;
use App\Http\Controllers\Api\Staf\DashboardController;
use App\Http\Controllers\Api\Staf\KeberangkatanController;
use App\Http\Controllers\Api\Staf\LaporanController;
use App\Http\Controllers\Api\Staf\MasterController;
use App\Http\Controllers\Api\Staf\PesananStafController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Publik (tanpa login)
|--------------------------------------------------------------------------
*/
Route::get('/info', [PublikController::class, 'info']);
Route::get('/pelabuhan', [PublikController::class, 'pelabuhan']);
Route::get('/jadwal', [PublikController::class, 'jadwal']);
Route::get('/jadwal/{jadwal}', [PublikController::class, 'jadwalDetail']);

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('/google', [AuthController::class, 'google'])->middleware('throttle:login');
    Route::post('/staf', [AuthController::class, 'staf'])->middleware('throttle:login');
    Route::post('/uji', [AuthController::class, 'uji'])->middleware('throttle:login');
    Route::get('/saya', [AuthController::class, 'saya']);
    Route::post('/keluar', [AuthController::class, 'keluar']);
});

/*
|--------------------------------------------------------------------------
| Penumpang (login Google)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'peran:penumpang'])->prefix('pesanan')->group(function () {
    Route::get('/', [PesananController::class, 'index']);
    Route::post('/', [PesananController::class, 'store'])->middleware('throttle:pesan');
    Route::get('/{kode}', [PesananController::class, 'show']);
    Route::post('/{kode}/bukti', [PesananController::class, 'bukti'])->middleware('throttle:pesan');
    Route::post('/{kode}/batal', [PesananController::class, 'batal']);
});

/*
|--------------------------------------------------------------------------
| Staf: Admin, Agen Mitra, Petugas (satu panel, akses per peran)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'peran:admin,agen,petugas'])->prefix('staf')->group(function () {
    Route::get('/ringkasan', [DashboardController::class, 'ringkasan']);

    // Admin + Agen Mitra
    Route::middleware('peran:admin,agen')->group(function () {
        Route::get('/opsi', [MasterController::class, 'opsi']);
        Route::get('/pesanan', [PesananStafController::class, 'index']);
        Route::post('/pesanan', [PesananStafController::class, 'store'])->middleware('throttle:pesan');
        Route::get('/pesanan/{pemesanan}', [PesananStafController::class, 'show']);
        Route::post('/pesanan/{pemesanan}/bukti', [PesananStafController::class, 'bukti']);
        Route::get('/bukti/{pembayaran}', [PesananStafController::class, 'fileBukti']);
        Route::get('/keberangkatan', [KeberangkatanController::class, 'index']);
        Route::post('/keberangkatan', [KeberangkatanController::class, 'simpan']);
        Route::delete('/keberangkatan/{status}', [KeberangkatanController::class, 'hapus']);
        Route::get('/laporan', [LaporanController::class, 'index']);
        Route::get('/laporan/excel', [LaporanController::class, 'excel']);
    });

    // Admin + Petugas: boarding
    Route::middleware(['peran:admin,petugas', 'throttle:scan'])->group(function () {
        Route::get('/manifes', [BoardingController::class, 'manifes']);
        Route::post('/boarding/periksa', [BoardingController::class, 'periksa']);
        Route::post('/boarding/naik', [BoardingController::class, 'naik']);
    });

    // Khusus admin
    Route::middleware('peran:admin')->group(function () {
        Route::post('/pesanan/{pemesanan}/verifikasi', [PesananStafController::class, 'verifikasi']);
        Route::post('/pesanan/{pemesanan}/pindah', [PesananStafController::class, 'pindah']);
        Route::post('/pesanan/{pemesanan}/batal', [PesananStafController::class, 'batal']);
        Route::post('/pesanan/{pemesanan}/refund', [PesananStafController::class, 'refund']);

        Route::prefix('master')->group(function () {
            Route::get('/pelabuhan', [MasterController::class, 'pelabuhan']);
            Route::post('/pelabuhan', [MasterController::class, 'simpanPelabuhan']);
            Route::put('/pelabuhan/{pelabuhan}', [MasterController::class, 'simpanPelabuhan']);
            Route::get('/armada', [MasterController::class, 'armada']);
            Route::post('/armada', [MasterController::class, 'simpanArmada']);
            Route::put('/armada/{armada}', [MasterController::class, 'simpanArmada']);
            Route::get('/jadwal', [MasterController::class, 'jadwal']);
            Route::post('/jadwal', [MasterController::class, 'simpanJadwal']);
            Route::put('/jadwal/{jadwal}', [MasterController::class, 'simpanJadwal']);
            Route::delete('/jadwal/{jadwal}', [MasterController::class, 'hapusJadwal']);
            Route::get('/akun', [MasterController::class, 'akun']);
            Route::post('/akun', [MasterController::class, 'simpanAkun']);
            Route::put('/akun/{pengguna}', [MasterController::class, 'simpanAkun']);
        });
    });
});
