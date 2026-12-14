<?php

use App\Http\Middleware\PastikanPeran;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Session\TokenMismatchException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Kenali HTTPS di balik reverse proxy / SSL Hostinger agar cookie sesi Sanctum selalu valid.
        $middleware->trustProxies(at: '*');
        // Front-end (React) memakai sesi + cookie lewat Sanctum, lengkap dengan perlindungan CSRF.
        $middleware->statefulApi();
        $middleware->alias(['peran' => PastikanPeran::class]);
        // Tidak ada halaman login di backend: tamu yang mengakses API selalu mendapat 401 JSON.
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : '/');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Pesan error dalam Bahasa Indonesia
        $exceptions->render(fn (AuthenticationException $e, Request $r) => $r->is('api/*')
            ? response()->json(['message' => 'Sesi berakhir atau belum masuk. Silakan masuk terlebih dahulu.'], 401) : null);
        $exceptions->render(fn (ThrottleRequestsException $e, Request $r) => response()->json(
            ['message' => 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'], 429, $e->getHeaders()));
        $exceptions->render(fn (TokenMismatchException $e, Request $r) => response()->json(
            ['message' => 'Sesi halaman kedaluwarsa. Muat ulang halaman lalu coba lagi.'], 419));
        $exceptions->render(function (NotFoundHttpException $e, Request $r) {
            if (! $r->is('api/*')) {
                return null;
            }
            $pesan = $e->getPrevious() instanceof ModelNotFoundException || $e->getMessage() === ''
                ? 'Data tidak ditemukan.' : $e->getMessage();

            return response()->json(['message' => $pesan], 404);
        });
        $exceptions->render(fn (HttpException $e, Request $r) => $r->is('api/*') && $e->getMessage() === ''
            ? response()->json(['message' => 'Terjadi kesalahan (HTTP '.$e->getStatusCode().').'], $e->getStatusCode()) : null);
    })->create();
