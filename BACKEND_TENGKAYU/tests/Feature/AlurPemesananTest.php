<?php

namespace Tests\Feature;

use App\Models\Armada;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\Pengguna;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Menguji aturan bisnis utama lewat API.
 * Jalankan: php artisan test
 */
class AlurPemesananTest extends TestCase
{
    use RefreshDatabase;

    private Pengguna $penumpang;

    private Pengguna $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Mail::fake();
        $this->travelTo(now()->setTime(6, 0));   // pagi hari, semua jadwal hari ini masih buka
        $this->seed(DatabaseSeeder::class);
        $this->penumpang = Pengguna::create(['nama' => 'Tes Penumpang', 'email' => 'tes@contoh.test', 'peran' => 'penumpang']);
        $this->admin = Pengguna::where('username', 'admin')->first();
    }

    private function jadwal(string $kapal): Jadwal
    {
        return Jadwal::whereHas('armada', fn ($q) => $q->where('nama', $kapal))->firstOrFail();
    }

    private function pesan(Pengguna $oleh, Jadwal $jadwal, string $tanggal, array $nama = ['Andi Saputra', 'Siti Rahma'], string $url = '/api/pesanan')
    {
        return $this->actingAs($oleh)->postJson($url, [
            'jadwal_id' => $jadwal->id, 'tanggal' => $tanggal, 'penumpang' => $nama, 'setuju' => true,
        ]);
    }

    public function test_jadwal_publik_menampilkan_sisa_kursi_dan_tarif(): void
    {
        $res = $this->getJson('/api/jadwal?tujuan=2&tanggal='.now()->addDay()->toDateString())->assertOk();
        $this->assertCount(23, $res->json('data.jadwal'));
        $this->assertSame(145000, $res->json('data.jadwal.0.harga'));
        $this->assertSame('tersedia', $res->json('data.jadwal.0.status'));
    }

    public function test_pemesanan_wajib_login(): void
    {
        $this->postJson('/api/pesanan', [])->assertUnauthorized();
    }

    public function test_alur_lengkap_pesan_bayar_tolak_upload_ulang_setujui_eTiket(): void
    {
        $besok = now()->addDay()->toDateString();
        $res = $this->pesan($this->penumpang, $this->jadwal('SB. Andalas VI'), $besok)->assertCreated();
        $kode = $res->json('data.kode_booking');
        $this->assertSame(290000, $res->json('data.total_harga'));                       // dihitung server
        $this->assertSame(now()->addMinutes(15)->format('Y-m-d H:i'), substr($res->json('data.batas_bayar'), 0, 16));

        // Maksimal 1 pesanan "Menunggu Pembayaran" per akun
        $this->pesan($this->penumpang, $this->jadwal('SB. Kalimantan'), $besok)->assertStatus(409);

        $bukti = fn () => ['metode' => 'transfer', 'bukti' => UploadedFile::fake()->image('bukti.jpg', 400, 600)];
        $this->postJson("/api/pesanan/{$kode}/bukti", $bukti())->assertCreated()->assertJsonPath('data.status', 'menunggu_verifikasi');
        $id = Pemesanan::where('kode_booking', $kode)->value('id');

        // Admin menolak -> 15 menit untuk upload ulang
        $this->actingAs($this->admin)->postJson("/api/staf/pesanan/{$id}/verifikasi", ['aksi' => 'tolak', 'alasan' => 'Nominal tidak sesuai'])
            ->assertOk()->assertJsonPath('data.status', 'ditolak');
        $this->actingAs($this->penumpang)->postJson("/api/pesanan/{$kode}/bukti", $bukti())->assertCreated();

        // Admin menyetujui -> lunas, e-tiket (QR) tersedia
        $this->actingAs($this->admin)->postJson("/api/staf/pesanan/{$id}/verifikasi", ['aksi' => 'setujui'])->assertJsonPath('data.status', 'lunas');
        $detail = $this->actingAs($this->penumpang)->getJson("/api/pesanan/{$kode}")->assertOk();
        $this->assertTrue($detail->json('data.tiket_tersedia'));
        $this->assertStringStartsWith('TKY1.'.$kode.'.', $detail->json('data.qr_token'));

        // Penumpang lain tidak bisa melihat pesanan ini
        $lain = Pengguna::create(['nama' => 'Orang Lain', 'email' => 'lain@contoh.test', 'peran' => 'penumpang']);
        $this->actingAs($lain)->getJson("/api/pesanan/{$kode}")->assertNotFound();
    }

    public function test_online_hanya_sampai_h_plus_7_dan_agen_hanya_kapalnya(): void
    {
        $this->pesan($this->penumpang, $this->jadwal('SB. Andalas VI'), now()->addDays(8)->toDateString())
            ->assertStatus(422)->assertJsonValidationErrors('tanggal');

        $agen = Pengguna::where('username', 'agen.andalas')->first();
        $this->pesan($agen, $this->jadwal('SB. Andalas VI'), now()->addDays(20)->toDateString(), ['Hasan Basri'], '/api/staf/pesanan')
            ->assertCreated()->assertJsonPath('data.kanal', 'agen');
        $this->pesan($agen, $this->jadwal('SB. Limex Kaltara'), now()->addDay()->toDateString(), ['Hasan Basri'], '/api/staf/pesanan')
            ->assertForbidden();
    }

    public function test_pesanan_kedaluwarsa_setelah_15_menit_dan_kursi_dilepas(): void
    {
        $besok = now()->addDay()->toDateString();
        $jadwal = $this->jadwal('SB. Andalas VI');
        $this->pesan($this->penumpang, $jadwal, $besok)->assertCreated();
        $this->assertSame(58, $this->getJson("/api/jadwal/{$jadwal->id}?tanggal={$besok}")->json('data.sisa_kursi'));

        $this->travel(16)->minutes();
        $this->assertSame(60, $this->getJson("/api/jadwal/{$jadwal->id}?tanggal={$besok}")->json('data.sisa_kursi'));
        $this->assertSame('kedaluwarsa', Pemesanan::latest('id')->value('status'));
    }

    public function test_kursi_tidak_bisa_melebihi_kapasitas(): void
    {
        $jadwal = $this->jadwal('SB. Andalas VI');
        Armada::whereKey($jadwal->armada_id)->update(['kapasitas' => 2]);
        $besok = now()->addDay()->toDateString();
        $this->pesan($this->penumpang, $jadwal, $besok)->assertCreated();
        $lain = Pengguna::create(['nama' => 'Orang Lain', 'email' => 'lain@contoh.test', 'peran' => 'penumpang']);
        $this->pesan($lain, $jadwal, $besok, ['Budi Santoso'])->assertStatus(409);
    }

    public function test_keberangkatan_dibatalkan_menutup_pemesanan(): void
    {
        $agen = Pengguna::where('username', 'agen.andalas')->first();
        $jadwal = $this->jadwal('SB. Andalas VI');
        $besok = now()->addDay()->toDateString();
        $this->actingAs($agen)->postJson('/api/staf/keberangkatan', [
            'jadwal_id' => $jadwal->id, 'tanggal' => $besok, 'status' => 'dibatalkan', 'alasan' => 'Gelombang tinggi',
        ])->assertCreated();

        $this->getJson("/api/jadwal/{$jadwal->id}?tanggal={$besok}")->assertJsonPath('data.status', 'dibatalkan');
        $this->pesan($this->penumpang, $jadwal, $besok)->assertStatus(409);
    }

    public function test_scan_qr_boarding_dan_scan_kedua_ditolak(): void
    {
        $petugas = Pengguna::where('username', 'petugas')->first();
        $p = Pemesanan::where('tanggal', now()->toDateString())->where('status', 'lunas')->firstOrFail();   // data demo
        $token = \App\Services\TokenTiket::buat($p);

        $res = $this->actingAs($petugas)->postJson('/api/staf/boarding/periksa', ['token' => $token])->assertOk();
        $ids = collect($res->json('data.pesanan.penumpang'))->pluck('id')->all();
        $this->postJson('/api/staf/boarding/naik', ['pemesanan_id' => $p->id, 'penumpang_ids' => $ids])->assertOk();
        $this->postJson('/api/staf/boarding/naik', ['pemesanan_id' => $p->id, 'penumpang_ids' => $ids])->assertStatus(409);

        // QR palsu ditolak
        $this->postJson('/api/staf/boarding/periksa', ['token' => 'TKY1.'.$p->kode_booking.'.palsu'])->assertStatus(422);
        // Agen tidak boleh scan
        $agen = Pengguna::where('username', 'agen.andalas')->first();
        $this->actingAs($agen)->postJson('/api/staf/boarding/periksa', ['token' => $token])->assertForbidden();
    }

    public function test_pindah_jadwal_dan_laporan_excel(): void
    {
        $p = Pemesanan::where('kode_booking', 'like', '%-0458')->firstOrFail();   // lunas, SB. Minsen Express XI
        $baru = $this->jadwal('SB. Kalimantan');
        $this->actingAs($this->admin)->postJson("/api/staf/pesanan/{$p->id}/pindah", ['jadwal_id' => $baru->id, 'tanggal' => $p->tanggal])
            ->assertOk()->assertJsonPath('data.kapal', 'SB. Kalimantan');

        $res = $this->get('/api/staf/laporan/excel?dari='.now()->toDateString().'&sampai='.now()->addDays(30)->toDateString());
        $res->assertOk();
        $this->assertStringContainsString('spreadsheetml', $res->headers->get('Content-Type'));
    }
}
