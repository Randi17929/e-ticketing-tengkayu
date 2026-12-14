<?php

namespace Tests\Feature;

use App\Models\Jadwal;
use App\Models\Pengguna;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Menguji verifikasi Google reCAPTCHA v2 saat mengirim bukti pembayaran.
 */
class RecaptchaTest extends TestCase
{
    use RefreshDatabase;

    private Pengguna $penumpang;

    private string $kode;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Mail::fake();
        $this->travelTo(now()->setTime(6, 0));
        $this->seed(DatabaseSeeder::class);

        $this->penumpang = Pengguna::create([
            'nama' => 'Tes Captcha',
            'email' => 'captcha@contoh.test',
            'peran' => 'penumpang',
        ]);

        $jadwal = Jadwal::whereHas('armada', fn ($q) => $q->where('nama', 'SB. Andalas VI'))->firstOrFail();
        $res = $this->actingAs($this->penumpang)->postJson('/api/pesanan', [
            'jadwal_id' => $jadwal->id,
            'tanggal' => now()->addDay()->toDateString(),
            'penumpang' => ['Tes Captcha'],
            'setuju' => true,
        ])->assertCreated();

        $this->kode = $res->json('data.kode_booking');
        config()->set('tengkayu.recaptcha_site_key', 'site-key-uji');
        config()->set('tengkayu.recaptcha_secret_key', 'secret-key-uji');
    }

    public function test_kirim_bukti_ditolak_jika_token_recaptcha_kosong(): void
    {
        $this->actingAs($this->penumpang)->postJson("/api/pesanan/{$this->kode}/bukti", [
            'metode' => 'transfer',
            'bukti' => UploadedFile::fake()->image('bukti.jpg', 400, 600),
        ])->assertStatus(422)->assertJsonValidationErrors('recaptcha_token');
    }

    public function test_kirim_bukti_ditolak_jika_google_menolak_token(): void
    {
        Http::fake([
            'https://www.google.com/recaptcha/api/siteverify' => Http::response(['success' => false], 200),
        ]);

        $this->actingAs($this->penumpang)->postJson("/api/pesanan/{$this->kode}/bukti", [
            'metode' => 'qris',
            'bukti' => UploadedFile::fake()->image('bukti.jpg', 400, 600),
            'recaptcha_token' => 'token-palsu',
        ])->assertStatus(422)->assertJsonValidationErrors('recaptcha_token');
    }

    public function test_kirim_bukti_berhasil_jika_recaptcha_valid(): void
    {
        Http::fake([
            'https://www.google.com/recaptcha/api/siteverify' => Http::response(['success' => true], 200),
        ]);

        $this->actingAs($this->penumpang)->postJson("/api/pesanan/{$this->kode}/bukti", [
            'metode' => 'transfer',
            'bukti' => UploadedFile::fake()->image('bukti.jpg', 400, 600),
            'recaptcha_token' => 'token-sah',
        ])->assertCreated()->assertJsonPath('data.status', 'menunggu_verifikasi');
    }
}
