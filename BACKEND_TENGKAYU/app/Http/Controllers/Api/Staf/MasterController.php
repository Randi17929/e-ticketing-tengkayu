<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Armada;
use App\Models\Jadwal;
use App\Models\Pelabuhan;
use App\Models\Pengguna;
use App\Services\LayananJadwal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Data master (khusus admin) + daftar pilihan untuk form staf. */
class MasterController extends Controller
{
    use Akses;

    /** Pilihan dropdown: tujuan, armada (agen: miliknya), agen. */
    public function opsi(Request $request): JsonResponse
    {
        $saya = $request->user();
        $armada = $this->armadaDiizinkan($saya);

        return response()->json(['data' => [
            'pelabuhan' => Pelabuhan::orderBy('tarif')->get(['id', 'nama', 'label', 'tarif', 'aktif'])
                ->map(fn ($p) => ['id' => $p->id, 'label' => $p->label_tampil, 'tarif' => $p->tarif, 'aktif' => $p->aktif]),
            'armada' => Armada::when($armada !== null, fn ($q) => $q->whereIn('id', $armada))->orderBy('nama')->get(['id', 'nama', 'kapasitas']),
            'agen' => $saya->adalah('admin') ? Pengguna::where('peran', 'agen')->orderBy('nama')->get(['id', 'nama']) : [],
            'batas_hari_agen' => config('tengkayu.batas_hari_agen'),
        ]]);
    }

    /* ---------------- Tujuan & tarif ---------------- */

    public function pelabuhan(LayananJadwal $jadwal): JsonResponse
    {
        return response()->json(['data' => $jadwal->ringkasanTujuan(semua: true)]);
    }

    public function simpanPelabuhan(Request $request, ?Pelabuhan $pelabuhan = null): JsonResponse
    {
        $data = $request->validate([
            'nama' => [$pelabuhan ? 'sometimes' : 'required', 'string', 'min:3', 'max:100', Rule::unique('pelabuhan')->ignore($pelabuhan)],
            'label' => ['nullable', 'string', 'max:100'],
            'tarif' => ['required', 'integer', 'min:1000', 'max:10000000'],
            'aktif' => ['boolean'],
        ]);
        $pelabuhan ??= new Pelabuhan;
        $pelabuhan->fill($data)->save();

        return response()->json(['data' => ['id' => $pelabuhan->id]], $pelabuhan->wasRecentlyCreated ? 201 : 200);
    }

    /* ---------------- Armada ---------------- */

    public function armada(): JsonResponse
    {
        $daftar = Armada::with('agen:id,nama')->withCount(['jadwal' => fn ($q) => $q->where('aktif', true)])->orderBy('nama')->get();

        return response()->json(['data' => $daftar->map(fn ($a) => [
            'id' => $a->id, 'nama' => $a->nama, 'kapasitas' => $a->kapasitas, 'sumber_kapasitas' => $a->sumber_kapasitas,
            'agen_id' => $a->agen_id, 'agen' => $a->agen?->nama, 'jumlah_jadwal' => $a->jadwal_count,
        ])]);
    }

    public function simpanArmada(Request $request, ?Armada $armada = null): JsonResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'min:3', 'max:100', Rule::unique('armada')->ignore($armada)],
            'kapasitas' => ['required', 'integer', 'min:1', 'max:200'],
            'agen_id' => ['nullable', Rule::exists('pengguna', 'id')->where('peran', 'agen')],
        ]);
        $armada ??= new Armada;
        if (! $armada->exists || (int) $data['kapasitas'] !== $armada->kapasitas) {
            $data['sumber_kapasitas'] = 'manual';
        }
        $armada->fill($data)->save();

        return response()->json(['data' => ['id' => $armada->id]], $armada->wasRecentlyCreated ? 201 : 200);
    }

    /* ---------------- Jadwal rutin ---------------- */

    public function jadwal(Request $request): JsonResponse
    {
        $f = $request->validate(['pelabuhan_id' => ['nullable', 'integer']]);
        $daftar = Jadwal::with(['armada', 'pelabuhan'])
            ->when($f['pelabuhan_id'] ?? null, fn ($q, $v) => $q->where('pelabuhan_id', $v))
            ->orderBy('pelabuhan_id')->orderBy('waktu_berangkat')->get();

        return response()->json(['data' => $daftar->map(fn (Jadwal $j) => [
            'id' => $j->id, 'armada_id' => $j->armada_id, 'nama' => $j->armada->nama, 'kapasitas' => $j->armada->kapasitas,
            'pelabuhan_id' => $j->pelabuhan_id, 'tujuan_label' => $j->pelabuhan->label_tampil,
            'berangkat' => $j->jam('waktu_berangkat'), 'tiba' => $j->jam('waktu_tiba'), 'durasi_menit' => $j->durasiMenit(),
            'dermaga' => $j->dermaga, 'aktif' => $j->aktif,
        ])]);
    }

    public function simpanJadwal(Request $request, ?Jadwal $jadwal = null): JsonResponse
    {
        $data = $request->validate([
            'armada_id' => ['required', 'integer', 'exists:armada,id'],
            'pelabuhan_id' => ['required', 'integer', 'exists:pelabuhan,id'],
            'berangkat' => ['required', 'date_format:H:i'],
            'tiba' => ['required', 'date_format:H:i', 'after:berangkat'],
            'dermaga' => ['required', 'string', 'max:30'],
            'aktif' => ['boolean'],
        ], ['tiba.after' => 'Jam tiba harus setelah jam berangkat.']);
        $jadwal ??= new Jadwal;
        $jadwal->fill([
            'armada_id' => $data['armada_id'], 'pelabuhan_id' => $data['pelabuhan_id'],
            'waktu_berangkat' => $data['berangkat'].':00', 'waktu_tiba' => $data['tiba'].':00',
            'dermaga' => $data['dermaga'], 'aktif' => $data['aktif'] ?? true,
        ])->save();

        return response()->json(['data' => ['id' => $jadwal->id]], $jadwal->wasRecentlyCreated ? 201 : 200);
    }

    public function hapusJadwal(Jadwal $jadwal): JsonResponse
    {
        if ($jadwal->pemesanan()->exists()) {
            $jadwal->update(['aktif' => false]);

            return response()->json(['data' => ['dinonaktifkan' => true]]);
        }
        $jadwal->delete();

        return response()->json(['data' => ['dihapus' => true]]);
    }

    /* ---------------- Akun staf ---------------- */

    public function akun(): JsonResponse
    {
        $daftar = Pengguna::whereIn('peran', Pengguna::PERAN_STAF)->withCount('armada')->orderBy('peran')->orderBy('nama')->get();

        return response()->json(['data' => $daftar->map(fn ($u) => $u->profil() + [
            'aktif' => $u->aktif, 'jumlah_kapal' => $u->armada_count,
            'terakhir_login' => $u->terakhir_login?->format('Y-m-d H:i:s'),
        ])]);
    }

    public function simpanAkun(Request $request, ?Pengguna $pengguna = null): JsonResponse
    {
        abort_if($pengguna && ! $pengguna->staf(), 404);
        $data = $request->validate([
            'nama' => ['required', 'string', 'min:3', 'max:100'],
            'username' => ['required', 'string', 'min:3', 'max:50', 'regex:/^[a-z0-9._-]+$/', Rule::unique('pengguna')->ignore($pengguna)],
            'password' => [$pengguna ? 'nullable' : 'required', 'string', 'min:8', 'max:100'],
            'peran' => ['required', 'in:admin,agen,petugas'],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'aktif' => ['boolean'],
        ], ['username.regex' => 'Username hanya huruf kecil, angka, titik, garis bawah, atau tanda hubung.']);

        if ($pengguna && $pengguna->id === $request->user()->id && (($data['aktif'] ?? true) === false || $data['peran'] !== 'admin')) {
            abort(422, 'Anda tidak bisa menonaktifkan atau menurunkan peran akun sendiri.');
        }
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $pengguna ??= new Pengguna;
        $pengguna->fill($data)->save();

        return response()->json(['data' => ['id' => $pengguna->id]], $pengguna->wasRecentlyCreated ? 201 : 200);
    }
}
