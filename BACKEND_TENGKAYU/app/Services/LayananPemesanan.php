<?php

namespace App\Services;

use App\Models\Jadwal;
use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Models\Pengguna;
use App\Models\Penumpang;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * Semua aturan bisnis pemesanan ada di sini, sehingga front-end hanya menampilkan.
 */
class LayananPemesanan
{
    public function __construct(private Notifikasi $notifikasi) {}

    /* ===================================================================
     * Kedaluwarsa otomatis
     * =================================================================== */

    /**
     * Pesanan yang belum dibayar / buktinya ditolak dan lewat batas waktu -> kedaluwarsa.
     * Dipanggil setiap kali jadwal/pesanan dibaca, dan oleh scheduler tiap menit.
     */
    public static function kedaluwarsakan(): int
    {
        $ids = Pemesanan::whereIn('status', ['menunggu_pembayaran', 'ditolak'])
            ->where('batas_bayar', '<', now())
            ->pluck('id');
        if ($ids->isEmpty()) {
            return 0;
        }
        Pemesanan::whereIn('id', $ids)->update(['status' => 'kedaluwarsa', 'updated_at' => now()]);
        DB::table('log_pemesanan')->insert($ids->map(fn ($id) => [
            'pemesanan_id' => $id,
            'aksi' => 'kedaluwarsa',
            'keterangan' => 'Lewat batas waktu, kursi dilepas.',
            'created_at' => now(),
        ])->all());

        return $ids->count();
    }

    /* ===================================================================
     * Membuat pesanan (online oleh penumpang, atau manual oleh agen/admin)
     * =================================================================== */

    /**
     * Validasi dan normalisasi input pemesanan (dipakai bersama oleh penumpang online & staf/agen).
     *
     * @return array<string, mixed>
     */
    public static function validasiInputPesanan(Request $request, bool $wajibSetuju = false): array
    {
        $maks = config('tengkayu.maks_penumpang');
        $aturan = [
            'jadwal_id' => ['required', 'integer'],
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'penumpang' => ['required', 'array', 'min:1', "max:{$maks}"],
            'penumpang.*' => ['required', 'string', 'min:3', 'max:100', "regex:/^[\pL .,'\-]+$/u"],
            'jumlah_bayi' => ['nullable', 'integer', 'min:0', 'lte:'.count((array) $request->input('penumpang', []))],
            'no_hp' => ['nullable', 'string', 'regex:/^(\+62|62|0)8[0-9\- ]{8,15}$/'],
            'catatan' => ['nullable', 'string', 'max:200'],
        ];
        if ($wajibSetuju) {
            $aturan['setuju'] = ['accepted'];
        } else {
            $aturan['email'] = ['nullable', 'email', 'max:150'];
        }

        $data = $request->validate($aturan, [
            'jumlah_bayi.lte' => 'Setiap bayi harus didampingi satu penumpang dewasa.',
            'setuju.accepted' => 'Anda wajib menyetujui syarat & ketentuan.',
        ]);
        $data['penumpang'] = array_map(fn ($n) => preg_replace('/\s+/', ' ', trim($n)), $data['penumpang']);

        return $data;
    }

    /**
     * @param  array{jadwal_id:int, tanggal:string, penumpang:array<string>, jumlah_bayi?:int, email?:?string, no_hp?:?string, catatan?:?string}  $data
     */
    public function buat(array $data, Pengguna $oleh): Pemesanan
    {
        self::kedaluwarsakan();
        $kanal = $oleh->adalah('penumpang') ? 'online' : 'agen';
        $tanggal = $data['tanggal'];

        // ---- Rentang tanggal: online H-0 s.d. H+7, agen/admin H-0 s.d. H+30 ----
        $batasHari = $kanal === 'online' ? config('tengkayu.batas_hari_online') : config('tengkayu.batas_hari_agen');
        $hariIni = now()->toDateString();
        if ($tanggal < $hariIni) {
            throw ValidationException::withMessages(['tanggal' => 'Tanggal keberangkatan tidak boleh di masa lalu.']);
        }
        if ($tanggal > now()->addDays($batasHari)->toDateString()) {
            throw ValidationException::withMessages(['tanggal' => $kanal === 'online'
                ? "Pemesanan online hanya untuk {$batasHari} hari ke depan. Untuk keberangkatan lebih jauh, hubungi Agen Mitra."
                : "Booking manual maksimal {$batasHari} hari ke depan."]);
        }

        // ---- Satu akun hanya boleh punya 1 pesanan yang belum dibayar ----
        if ($kanal === 'online') {
            $belumBayar = Pemesanan::where('pengguna_id', $oleh->id)->where('status', 'menunggu_pembayaran')->first();
            if ($belumBayar) {
                abort(409, "Anda masih punya pesanan {$belumBayar->kode_booking} yang belum dibayar. Selesaikan atau batalkan dulu sebelum memesan lagi.");
            }
        }

        $pemesanan = DB::transaction(function () use ($data, $oleh, $kanal, $tanggal) {
            // Kunci baris jadwal: pemesanan lain untuk jadwal yang sama menunggu sampai transaksi ini selesai.
            $jadwal = Jadwal::with(['armada', 'pelabuhan'])->lockForUpdate()->find($data['jadwal_id']);
            if (! $jadwal || ! $jadwal->aktif || ! $jadwal->pelabuhan->aktif) {
                abort(404, 'Jadwal tidak ditemukan atau sudah tidak aktif.');
            }
            if ($oleh->adalah('agen') && $jadwal->armada->agen_id !== $oleh->id) {
                abort(403, 'Anda hanya bisa membuat booking untuk kapal yang Anda pegang.');
            }

            $status = LayananJadwal::statusPada($jadwal->id, $tanggal);
            if ($status?->status === 'dibatalkan') {
                abort(409, 'Keberangkatan ini dibatalkan: '.$status->alasan);
            }
            $berangkat = LayananJadwal::waktuBerangkat($jadwal, $tanggal, $status);
            if (now()->gte($berangkat->copy()->subMinutes(config('tengkayu.tutup_sebelum_berangkat_menit')))) {
                abort(409, 'Pemesanan untuk jadwal ini sudah ditutup ('.config('tengkayu.tutup_sebelum_berangkat_menit').' menit sebelum berangkat).');
            }

            $jumlah = count($data['penumpang']);
            $kursi = $this->pilihKursi($jadwal, $tanggal, $jumlah);

            $batas = $this->hitungBatasBayar($kanal, $berangkat);
            $pemesanan = Pemesanan::create([
                'kode_booking' => $this->kodeBaru($tanggal),
                'jadwal_id' => $jadwal->id,
                'tanggal' => $tanggal,
                'kanal' => $kanal,
                'pengguna_id' => $kanal === 'online' ? $oleh->id : null,
                'dibuat_oleh' => $kanal === 'agen' ? $oleh->id : null,
                'nama_pemesan' => $data['penumpang'][0],
                'email' => $kanal === 'online' ? $oleh->email : ($data['email'] ?? null),
                'no_hp' => $data['no_hp'] ?? null,
                'jumlah_penumpang' => $jumlah,
                'jumlah_bayi' => (int) ($data['jumlah_bayi'] ?? 0),
                'harga_satuan' => $jadwal->pelabuhan->tarif,
                'total_harga' => $jadwal->pelabuhan->tarif * $jumlah,   // dihitung di server, bukan dari browser
                'catatan' => $data['catatan'] ?? null,
                'status' => 'menunggu_pembayaran',
                'batas_bayar' => $batas,
            ]);
            foreach ($data['penumpang'] as $i => $nama) {
                $pemesanan->penumpang()->create(['nama' => $nama, 'nomor_kursi' => $kursi[$i]]);
            }
            $pemesanan->catat('dibuat', $kanal === 'online' ? 'Pesanan online dibuat.' : 'Booking manual oleh '.$oleh->nama.'.', $oleh->id);

            return $pemesanan;
        });

        $this->notifikasi->kirim($pemesanan, 'dibuat');

        return $pemesanan;
    }

    /** Kursi kosong dengan nomor terkecil. */
    private function pilihKursi(Jadwal $jadwal, string $tanggal, int $jumlah, ?int $kecualiPemesananId = null): array
    {
        $terpakai = array_flip(LayananJadwal::kursiTerpakai($jadwal->id, $tanggal, $kecualiPemesananId));
        $kursi = [];
        for ($n = 1; $n <= $jadwal->armada->kapasitas && count($kursi) < $jumlah; $n++) {
            if (! isset($terpakai[$n])) {
                $kursi[] = $n;
            }
        }
        if (count($kursi) < $jumlah) {
            $sisa = $jadwal->armada->kapasitas - count($terpakai);
            abort(409, $sisa > 0 ? "Kursi tidak cukup. Sisa {$sisa} kursi untuk jadwal ini." : 'Maaf, kursi untuk jadwal ini sudah penuh.');
        }

        return $kursi;
    }

    private function hitungBatasBayar(string $kanal, Carbon $berangkat): Carbon
    {
        $normal = $kanal === 'online'
            ? now()->addMinutes(config('tengkayu.batas_bayar_online_menit'))
            : now()->addHours(config('tengkayu.batas_konfirmasi_agen_jam'));
        $palingLambat = $berangkat->copy()->subMinutes(config('tengkayu.batas_bayar_sebelum_berangkat_menit'));

        return $normal->lt($palingLambat) ? $normal : $palingLambat;
    }

    /** TKY-<tanggal berangkat YYMMDD>-<4 digit acak>, dijamin unik. */
    private function kodeBaru(string $tanggal): string
    {
        $ymd = Carbon::parse($tanggal)->format('ymd');
        do {
            $kode = 'TKY-'.$ymd.'-'.str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);
        } while (Pemesanan::where('kode_booking', $kode)->exists());

        return $kode;
    }

    /* ===================================================================
     * Bukti pembayaran
     * =================================================================== */

    public function unggahBukti(Pemesanan $p, UploadedFile $file, string $metode, Pengguna $oleh): Pemesanan
    {
        self::kedaluwarsakan();
        $p->refresh();

        match ($p->status) {
            'menunggu_verifikasi' => abort(409, 'Bukti pembayaran sudah diterima dan sedang diverifikasi admin.'),
            'lunas' => abort(409, 'Pesanan ini sudah lunas.'),
            'kedaluwarsa' => abort(409, 'Batas waktu pembayaran sudah lewat dan kursi sudah dilepas. Silakan buat pesanan baru.'),
            'dibatalkan' => abort(409, 'Pesanan ini sudah dibatalkan.'),
            default => null,
        };

        $path = $file->store('bukti', 'local');   // storage/app/private/bukti (tidak bisa dibuka publik)

        DB::transaction(function () use ($p, $file, $metode, $oleh, $path) {
            $p->pembayaran()->create([
                'metode' => $metode,
                'file_bukti' => $path,
                'nama_file_asli' => mb_substr($file->getClientOriginalName(), 0, 150),
                'ukuran_file' => $file->getSize(),
                'mime' => $file->getMimeType(),
                'status' => 'menunggu',
                'diunggah_oleh' => $oleh->id,
            ]);
            $p->update(['status' => 'menunggu_verifikasi']);
            $p->catat('bukti_diunggah', $metode === 'setoran_agen' ? 'Bukti setoran agen diunggah.' : 'Bukti pembayaran diunggah.', $oleh->id);
        });

        return $p->refresh();
    }

    /* ===================================================================
     * Verifikasi oleh admin (simulasi validasi pembayaran)
     * =================================================================== */

    /**
     * Di sistem sungguhan, konfirmasi bisa datang dari webhook payment gateway.
     * Webhook seperti itu cukup memanggil method ini juga.
     */
    public function verifikasi(Pemesanan $p, string $aksi, ?string $alasan, Pengguna $admin): Pemesanan
    {
        $hasil = DB::transaction(function () use ($p, $aksi, $alasan, $admin) {
            $p = Pemesanan::with('jadwal')->lockForUpdate()->findOrFail($p->id);
            if ($p->status !== 'menunggu_verifikasi') {
                abort(409, 'Pesanan ini tidak sedang menunggu verifikasi (status: '.Pemesanan::LABEL_STATUS[$p->status].').');
            }
            $bayar = $p->pembayaran()->where('status', 'menunggu')->latest('id')->first();
            if (! $bayar) {
                abort(409, 'Tidak ada bukti yang menunggu verifikasi.');
            }

            if ($aksi === 'setujui') {
                $bayar->update(['status' => 'disetujui', 'diverifikasi_pada' => now(), 'diverifikasi_oleh' => $admin->id]);
                $p->update(['status' => 'lunas']);
                $p->catat('disetujui', 'Pembayaran diverifikasi oleh '.$admin->nama.'.', $admin->id);

                return [$p, $p->kanal === 'agen' ? 'dikonfirmasi' : 'lunas'];
            }

            // Ditolak: beri waktu baru untuk upload ulang (online 15 menit, agen 24 jam)
            $status = LayananJadwal::statusPada($p->jadwal_id, $p->tanggal);
            $batas = $this->hitungBatasBayar($p->kanal, LayananJadwal::waktuBerangkat($p->jadwal, $p->tanggal, $status));
            $bayar->update(['status' => 'ditolak', 'alasan_tolak' => $alasan, 'diverifikasi_pada' => now(), 'diverifikasi_oleh' => $admin->id]);
            $p->update(['status' => $batas->gt(now()) ? 'ditolak' : 'kedaluwarsa', 'batas_bayar' => $batas]);
            $p->catat('ditolak', 'Bukti ditolak: '.$alasan, $admin->id);

            return [$p, $p->status === 'ditolak' ? 'ditolak' : null];
        });

        [$p, $jenisEmail] = $hasil;
        if ($jenisEmail) {
            $this->notifikasi->kirim($p, $jenisEmail);
        }

        return $p;
    }

    /* ===================================================================
     * Pembatalan
     * =================================================================== */

    /** Dibatalkan oleh penumpang sendiri (hanya selama belum dibayar). */
    public function batalkanOlehPenumpang(Pemesanan $p, Pengguna $oleh): Pemesanan
    {
        self::kedaluwarsakan();
        $p->refresh();
        if (! in_array($p->status, ['menunggu_pembayaran', 'ditolak'], true)) {
            abort(409, 'Pesanan dengan status "'.Pemesanan::LABEL_STATUS[$p->status].'" tidak bisa dibatalkan sendiri. Hubungi CS.');
        }
        $p->update(['status' => 'dibatalkan']);
        $p->catat('dibatalkan', 'Dibatalkan oleh pemesan, kursi dilepas.', $oleh->id);

        return $p;
    }

    /** Dibatalkan oleh admin (mis. kapal batal karena cuaca), status refund dicatat. */
    public function batalkanOlehAdmin(Pemesanan $p, string $statusRefund, string $alasan, Pengguna $admin): Pemesanan
    {
        if (in_array($p->status, ['kedaluwarsa', 'dibatalkan'], true)) {
            abort(409, 'Pesanan ini sudah tidak aktif.');
        }
        $refund = $p->status === 'lunas' ? $statusRefund : 'tidak_ada';
        $p->update(['status' => 'dibatalkan', 'status_refund' => $refund]);
        $p->catat('dibatalkan', 'Dibatalkan admin: '.$alasan.($refund !== 'tidak_ada' ? ' (refund: '.str_replace('_', ' ', $refund).')' : ''), $admin->id);
        $this->notifikasi->kirim($p, 'dibatalkan', ['alasan' => $alasan]);

        return $p;
    }

    public function ubahStatusRefund(Pemesanan $p, string $statusRefund, Pengguna $admin): Pemesanan
    {
        if ($p->status !== 'dibatalkan' || $p->status_refund === 'tidak_ada') {
            abort(409, 'Status refund hanya untuk pesanan lunas yang dibatalkan.');
        }
        $p->update(['status_refund' => $statusRefund]);
        $p->catat('refund', 'Status refund: '.str_replace('_', ' ', $statusRefund).'.', $admin->id);

        return $p;
    }

    /* ===================================================================
     * Pindah jadwal (tanpa biaya, mis. karena keberangkatan dibatalkan)
     * =================================================================== */

    public function pindah(Pemesanan $p, int $jadwalBaruId, string $tanggalBaru, Pengguna $admin): Pemesanan
    {
        if (! in_array($p->status, ['menunggu_pembayaran', 'menunggu_verifikasi', 'lunas', 'ditolak'], true)) {
            abort(409, 'Hanya pesanan aktif yang bisa dipindah.');
        }
        if ($tanggalBaru < now()->toDateString()) {
            throw ValidationException::withMessages(['tanggal' => 'Tanggal tujuan tidak boleh di masa lalu.']);
        }

        $p = DB::transaction(function () use ($p, $jadwalBaruId, $tanggalBaru, $admin) {
            $p = Pemesanan::with(['jadwal.armada', 'jadwal.pelabuhan', 'penumpang'])->lockForUpdate()->findOrFail($p->id);
            $baru = Jadwal::with(['armada', 'pelabuhan'])->lockForUpdate()->findOrFail($jadwalBaruId);
            if ($baru->pelabuhan_id !== $p->jadwal->pelabuhan_id) {
                throw ValidationException::withMessages(['jadwal_id' => 'Pindah jadwal hanya ke rute (tujuan) yang sama.']);
            }
            if ($baru->id === $p->jadwal_id && $tanggalBaru === $p->tanggal) {
                throw ValidationException::withMessages(['jadwal_id' => 'Jadwal tujuan sama dengan jadwal sekarang.']);
            }
            $status = LayananJadwal::statusPada($baru->id, $tanggalBaru);
            if ($status?->status === 'dibatalkan') {
                abort(409, 'Jadwal tujuan juga dibatalkan pada tanggal itu.');
            }
            if (now()->gte(LayananJadwal::waktuBerangkat($baru, $tanggalBaru, $status))) {
                abort(409, 'Jadwal tujuan sudah berangkat.');
            }

            $kursi = $this->pilihKursi($baru, $tanggalBaru, $p->penumpang->count(), $p->id);
            $lama = $p->jadwal->armada->nama.' '.$p->jadwal->jam('waktu_berangkat').', '.Carbon::parse($p->tanggal)->format('d/m/Y');
            foreach ($p->penumpang as $i => $orang) {
                $orang->update(['nomor_kursi' => $kursi[$i], 'naik_pada' => null, 'naik_dicatat_oleh' => null]);
            }
            $p->update(['jadwal_id' => $baru->id, 'tanggal' => $tanggalBaru]);
            $p->catat('dipindah', "Dipindah dari {$lama} ke {$baru->armada->nama} ".$baru->jam('waktu_berangkat').', '.Carbon::parse($tanggalBaru)->format('d/m/Y').' tanpa biaya.', $admin->id);

            return $p->refresh();
        });

        $this->notifikasi->kirim($p, 'dipindah');

        return $p;
    }

    /* ===================================================================
     * Bentuk data untuk JSON
     * =================================================================== */

    public function data(Pemesanan $p, bool $untukStaf = false): array
    {
        $p->loadMissing(['jadwal.armada.agen', 'jadwal.pelabuhan', 'penumpang', 'pembayaran', 'log']);
        $j = $p->jadwal;
        $status = LayananJadwal::statusPada($j->id, $p->tanggal);
        $berangkat = LayananJadwal::waktuBerangkat($j, $p->tanggal, $status);
        $terakhir = $p->pembayaran->last();
        $agen = $j->armada->agen;

        $data = [
            'id' => $p->id,
            'kode_booking' => $p->kode_booking,
            'kanal' => $p->kanal,
            'status' => $p->status,
            'status_label' => Pemesanan::LABEL_STATUS[$p->status],
            'status_refund' => $p->status_refund,
            'kapal' => $j->armada->nama,
            'asal' => 'Tarakan (Tengkayu)',
            'tujuan_id' => $j->pelabuhan_id,
            'tujuan_label' => $j->pelabuhan->label_tampil,
            'jadwal_id' => $j->id,
            'tanggal' => $p->tanggal,
            'berangkat' => $berangkat->format('H:i'),
            'berangkat_jadwal' => $j->jam('waktu_berangkat'),
            'tiba' => $j->jam('waktu_tiba'),
            'durasi_menit' => $j->durasiMenit(),
            'dermaga' => $j->dermaga,
            'keberangkatan' => $status ? ['status' => $status->status, 'jam_baru' => $status->jam_baru ? substr($status->jam_baru, 0, 5) : null, 'alasan' => $status->alasan] : null,
            'nama_pemesan' => $p->nama_pemesan,
            'email' => $p->email,
            'no_hp' => $p->no_hp,
            'jumlah_penumpang' => $p->jumlah_penumpang,
            'jumlah_bayi' => $p->jumlah_bayi,
            'harga_satuan' => $p->harga_satuan,
            'total_harga' => $p->total_harga,
            'catatan' => $p->catatan,
            'batas_bayar' => $p->batas_bayar?->format('Y-m-d H:i:s'),
            // Sisa detik dihitung server agar hitung mundur tidak terpengaruh jam/zona waktu perangkat.
            'sisa_detik_bayar' => $p->batas_bayar && in_array($p->status, ['menunggu_pembayaran', 'ditolak'], true)
                ? max(0, (int) now()->diffInSeconds($p->batas_bayar, false)) : null,
            'dibuat_pada' => $p->created_at?->format('Y-m-d H:i:s'),
            'diperbarui_pada' => $p->updated_at?->format('Y-m-d H:i:s'),
            'penumpang' => $p->penumpang->map(fn (Penumpang $x) => [
                'id' => $x->id,
                'nama' => $x->nama,
                'kursi' => Penumpang::labelKursi($x->nomor_kursi),
                'naik_pada' => $x->naik_pada?->format('Y-m-d H:i:s'),
            ])->values(),
            'pembayaran' => $terakhir ? $this->dataPembayaran($terakhir) : null,
            'bisa_upload' => in_array($p->status, ['menunggu_pembayaran', 'ditolak'], true) && $p->batas_bayar?->isFuture(),
            'bisa_batal' => in_array($p->status, ['menunggu_pembayaran', 'ditolak'], true),
            'tiket_tersedia' => $p->status === 'lunas',
            'qr_token' => $p->status === 'lunas' ? TokenTiket::buat($p) : null,
            'agen' => $agen ? ['nama' => $agen->nama, 'no_hp' => $agen->no_hp] : null,
            'timeline' => [
                'dibuat' => $p->created_at?->format('Y-m-d H:i:s'),
                'diunggah' => $terakhir?->created_at?->format('Y-m-d H:i:s'),
                'diverifikasi' => $terakhir?->status === 'disetujui' ? $terakhir->diverifikasi_pada?->format('Y-m-d H:i:s') : null,
            ],
            'riwayat' => $p->log->map(fn ($l) => [
                'aksi' => $l->aksi,
                'keterangan' => $l->keterangan,
                'waktu' => $l->created_at?->format('Y-m-d H:i:s'),
            ])->values(),
        ];

        if ($untukStaf) {
            $data['riwayat_pembayaran'] = $p->pembayaran->map(fn ($b) => $this->dataPembayaran($b))->values();
            $data['dibuat_oleh'] = $p->pembuat?->nama;
        }

        return $data;
    }

    private function dataPembayaran(Pembayaran $b): array
    {
        return [
            'id' => $b->id,
            'metode' => $b->metode,
            'nama_file' => $b->nama_file_asli,
            'ukuran_file' => $b->ukuran_file,
            'mime' => $b->mime,
            'status' => $b->status,
            'alasan_tolak' => $b->alasan_tolak,
            'diunggah_pada' => $b->created_at?->format('Y-m-d H:i:s'),
            'diverifikasi_pada' => $b->diverifikasi_pada?->format('Y-m-d H:i:s'),
        ];
    }

    /** Ringkasan singkat untuk daftar. */
    public function ringkas(Pemesanan $p): array
    {
        $p->loadMissing(['jadwal.armada', 'jadwal.pelabuhan']);

        return [
            'id' => $p->id,
            'kode_booking' => $p->kode_booking,
            'kanal' => $p->kanal,
            'status' => $p->status,
            'status_label' => Pemesanan::LABEL_STATUS[$p->status],
            'status_refund' => $p->status_refund,
            'kapal' => $p->jadwal->armada->nama,
            'tujuan_label' => $p->jadwal->pelabuhan->label_tampil,
            'tanggal' => $p->tanggal,
            'berangkat' => $p->jadwal->jam('waktu_berangkat'),
            'nama_pemesan' => $p->nama_pemesan,
            'email' => $p->email,
            'no_hp' => $p->no_hp,
            'jumlah_penumpang' => $p->jumlah_penumpang,
            'total_harga' => $p->total_harga,
            'batas_bayar' => $p->batas_bayar?->format('Y-m-d H:i:s'),
            'sisa_detik_bayar' => $p->batas_bayar && in_array($p->status, ['menunggu_pembayaran', 'ditolak'], true)
                ? max(0, (int) now()->diffInSeconds($p->batas_bayar, false)) : null,
            'dibuat_pada' => $p->created_at?->format('Y-m-d H:i:s'),
        ];
    }

    public static function hapusFileBukti(Pembayaran $b): void
    {
        Storage::disk('local')->delete($b->file_bukti);
    }
}
