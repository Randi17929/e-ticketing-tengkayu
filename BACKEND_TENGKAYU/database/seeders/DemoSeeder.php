<?php

namespace Database\Seeders;

use App\Models\Armada;
use App\Models\Jadwal;
use App\Models\Pemesanan;
use App\Models\Pengguna;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Data demo untuk asistensi di lokal. JANGAN dijalankan di hosting.
 * Akun: admin/admin123, petugas/petugas123, agen.<nama>/agen123 (mis. agen.andalas)
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Pengguna::updateOrCreate(['username' => 'admin'], ['nama' => 'Admin Pelabuhan', 'password' => 'admin123', 'peran' => 'admin', 'no_hp' => '0812-0000-0001']);
        Pengguna::updateOrCreate(['username' => 'petugas'], ['nama' => 'Petugas Dermaga', 'password' => 'petugas123', 'peran' => 'petugas', 'no_hp' => '0812-0000-0002']);

        // Agen Mitra sesuai pengelompokan kapal per agen di PDF, nomor HP dummy
        $agen = [];
        $urut = 1;
        foreach (require database_path('data/jadwal_resmi.php') as $rute) {
            foreach ($rute['kapal'] as $kapal) {
                $grup = $kapal[6];
                if (! $grup) {
                    continue;
                }
                $agen[$grup] ??= Pengguna::updateOrCreate(['username' => 'agen.'.Str::slug($grup, '')], [
                    'nama' => 'Agen '.$grup,
                    'password' => 'agen123',
                    'peran' => 'agen',
                    'no_hp' => sprintf('0812-0000-01%02d', $urut++),
                ]);
                Armada::where('nama', $kapal[0])->update(['agen_id' => $agen[$grup]->id]);
            }
        }

        // Penumpang contoh (akun login uji "Penumpang Uji" memakai email ini)
        $uji = Pengguna::updateOrCreate(['email' => Pengguna::emailUji('Penumpang Uji')], ['nama' => 'Penumpang Uji', 'peran' => 'penumpang']);
        $budi = Pengguna::updateOrCreate(['email' => 'budi.hartono@contoh.test'], ['nama' => 'Budi Hartono', 'peran' => 'penumpang']);
        $rina = Pengguna::updateOrCreate(['email' => 'rina.marlina@contoh.test'], ['nama' => 'Rina Marlina', 'peran' => 'penumpang']);

        $besok = now()->addDay()->toDateString();
        $hariIni = now()->toDateString();
        $buktiContoh = 'bukti/contoh-bukti.png';
        Storage::disk('local')->put($buktiContoh, file_get_contents(database_path('data/contoh-bukti.png')));

        // 1. Lunas (besok) milik Penumpang Uji -> bisa buka e-tiket
        $this->pesanan($uji, 'SB. Minsen Express XI', $besok, '0458', ['Andi Saputra', 'Siti Rahma'], [12, 13], 'lunas', 'transfer', $admin, $buktiContoh);
        // 2. Menunggu verifikasi (besok), metode QRIS
        $this->pesanan($budi, 'SB. Tri Putri TD 2005', $besok, '1203', ['Budi Hartono'], [1], 'menunggu_verifikasi', 'qris', null, $buktiContoh);
        // 3. Lunas hari ini -> untuk mencoba Scan QR boarding
        $this->pesanan($rina, 'SB. Menara Niklas', $hariIni, '7711', ['Rina Marlina', 'Dodi Pratama', 'Sari Wulandari'], [1, 2, 3], 'lunas', 'transfer', $admin, $buktiContoh, bayi: 1);
        // 4. Booking Agen Andalas (H+10) menunggu konfirmasi admin
        if (isset($agen['Andalas'])) {
            $this->pesanan(null, 'SB. Andalas VII', now()->addDays(10)->toDateString(), '5520', ['Hasan Basri', 'Nurhayati'], [1, 2], 'menunggu_verifikasi', 'setoran_agen', null, $buktiContoh, agen: $agen['Andalas']);
        }
    }

    private function pesanan(?Pengguna $pemilik, string $kapal, string $tanggal, string $akhiran, array $nama, array $kursi, string $status, string $metode, ?Pengguna $verifikator, string $bukti, int $bayi = 0, ?Pengguna $agen = null): void
    {
        $jadwal = Jadwal::with('pelabuhan')->whereHas('armada', fn ($q) => $q->where('nama', $kapal))->firstOrFail();
        $kode = 'TKY-'.Carbon::parse($tanggal)->format('ymd').'-'.$akhiran;
        Pemesanan::where('kode_booking', $kode)->delete();

        $p = Pemesanan::create([
            'kode_booking' => $kode,
            'jadwal_id' => $jadwal->id,
            'tanggal' => $tanggal,
            'kanal' => $agen ? 'agen' : 'online',
            'pengguna_id' => $pemilik?->id,
            'dibuat_oleh' => $agen?->id,
            'nama_pemesan' => $nama[0],
            'email' => $pemilik?->email,
            'no_hp' => $agen ? '0813-0000-5520' : null,
            'jumlah_penumpang' => count($nama),
            'jumlah_bayi' => $bayi,
            'harga_satuan' => $jadwal->pelabuhan->tarif,
            'total_harga' => $jadwal->pelabuhan->tarif * count($nama),
            'status' => $status,
            'batas_bayar' => $agen ? now()->addHours(20) : now()->addMinutes(10),
        ]);
        foreach ($nama as $i => $n) {
            $p->penumpang()->create(['nama' => $n, 'nomor_kursi' => $kursi[$i]]);
        }
        $p->catat('dibuat', $agen ? 'Booking manual oleh '.$agen->nama.'.' : 'Pesanan online dibuat.', $agen?->id ?? $pemilik?->id);
        $p->pembayaran()->create([
            'metode' => $metode, 'file_bukti' => $bukti, 'nama_file_asli' => 'bukti_transfer.png', 'ukuran_file' => 51200, 'mime' => 'image/png',
            'status' => $status === 'lunas' ? 'disetujui' : 'menunggu',
            'diverifikasi_pada' => $status === 'lunas' ? now() : null, 'diverifikasi_oleh' => $verifikator?->id,
            'diunggah_oleh' => $agen?->id ?? $pemilik?->id,
        ]);
        $p->catat('bukti_diunggah', 'Bukti pembayaran diunggah.', $agen?->id ?? $pemilik?->id);
        if ($status === 'lunas') {
            $p->catat('disetujui', 'Pembayaran diverifikasi oleh '.$verifikator->nama.'.', $verifikator->id);
        }
    }
}
