<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Pemakaian di route: ->middleware('peran:admin,agen') */
class PastikanPeran
{
    public function handle(Request $request, Closure $next, string ...$peran): Response
    {
        $pengguna = $request->user();
        if (! $pengguna || ! $pengguna->aktif) {
            abort(401, 'Silakan masuk terlebih dahulu.');
        }
        if (! $pengguna->adalah(...$peran)) {
            abort(403, 'Anda tidak punya akses ke fitur ini.');
        }

        return $next($request);
    }
}
