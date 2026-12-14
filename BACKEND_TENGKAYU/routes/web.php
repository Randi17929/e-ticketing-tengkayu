<?php

use Illuminate\Support\Facades\Route;

// Backend ini hanya menyediakan API. Tampilan ada di FRONTEND_TENGKAYU.
Route::get('/', fn () => response()->json([
    'aplikasi' => 'API E-Ticketing Speedboat Pelabuhan Tengkayu',
    'status' => 'berjalan',
]));
