<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pengguna;
use App\Services\VerifikasiGoogle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /** Penumpang: login dengan akun Google (ID token dari Google Identity Services). */
    public function google(Request $request, VerifikasiGoogle $google): JsonResponse
    {
        $data = $request->validate(['credential' => ['required', 'string', 'max:4096']]);
        $akunGoogle = $google->verifikasi($data['credential']);

        $pengguna = Pengguna::where('google_id', $akunGoogle['sub'])->first()
            ?? Pengguna::where('email', $akunGoogle['email'])->first();

        if ($pengguna && $pengguna->staf()) {
            throw ValidationException::withMessages(['credential' => 'Email ini terdaftar sebagai akun staf. Masuk lewat Portal Admin.']);
        }
        if ($pengguna && ! $pengguna->aktif) {
            abort(403, 'Akun Anda dinonaktifkan. Hubungi CS.');
        }

        $pengguna ??= new Pengguna(['peran' => 'penumpang']);
        $pengguna->fill([
            'google_id' => $akunGoogle['sub'],
            'email' => $akunGoogle['email'],
            'nama' => $pengguna->exists ? $pengguna->nama : $akunGoogle['nama'],
            'avatar_url' => $akunGoogle['foto'],
            'terakhir_login' => now(),
        ])->save();

        return $this->masuk($request, $pengguna);
    }

    /** Admin, Agen Mitra, Petugas: username + password (akun dibuat admin). */
    public function staf(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:50'],
            'password' => ['required', 'string', 'max:100'],
        ]);
        $pengguna = Pengguna::where('username', $data['username'])->whereIn('peran', Pengguna::PERAN_STAF)->first();

        if (! $pengguna || ! Hash::check($data['password'], (string) $pengguna->password)) {
            abort(401, 'Username atau password salah.');
        }
        if (! $pengguna->aktif) {
            abort(403, 'Akun ini dinonaktifkan. Hubungi admin.');
        }
        $pengguna->update(['terakhir_login' => now()]);

        return $this->masuk($request, $pengguna);
    }

    /** Login uji (hanya lokal): masuk sebagai penumpang tanpa Google. */
    public function uji(Request $request): JsonResponse
    {
        abort_unless(config('tengkayu.login_uji'), 404);
        $data = $request->validate(['nama' => ['nullable', 'string', 'max:100']]);
        $nama = trim($data['nama'] ?? '') ?: 'Penumpang Uji';
        $email = Pengguna::emailUji($nama);

        $pengguna = Pengguna::firstOrCreate(['email' => $email], ['nama' => $nama, 'peran' => 'penumpang']);
        $pengguna->update(['terakhir_login' => now()]);

        return $this->masuk($request, $pengguna);
    }

    public function saya(Request $request): JsonResponse
    {
        $pengguna = Auth::guard('web')->user();

        return response()->json(['data' => $pengguna?->aktif ? $pengguna->profil() : null]);
    }

    public function keluar(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['data' => null]);
    }

    private function masuk(Request $request, Pengguna $pengguna): JsonResponse
    {
        Auth::guard('web')->login($pengguna, remember: $pengguna->adalah('penumpang'));
        $request->session()->regenerate();   // cegah session fixation

        return response()->json(['data' => $pengguna->profil()]);
    }
}
