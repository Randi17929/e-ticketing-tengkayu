<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        /*
         * Status pesanan:
         *   menunggu_pembayaran -> menunggu_verifikasi -> lunas
         *   menunggu_verifikasi -> ditolak (upload ulang) -> menunggu_verifikasi
         *   menunggu_pembayaran / ditolak -> kedaluwarsa (lewat batas waktu, kursi dilepas)
         *   menunggu_pembayaran / ditolak -> dibatalkan (oleh penumpang)
         *   lunas -> dibatalkan (oleh admin, mis. kapal batal karena cuaca; status_refund dicatat)
         */
        Schema::create('pemesanan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_booking', 20)->unique();
            $table->foreignId('jadwal_id')->constrained('jadwal');
            $table->date('tanggal');
            $table->enum('kanal', ['online', 'agen']);
            $table->foreignId('pengguna_id')->nullable()->constrained('pengguna')->nullOnDelete();   // pemilik (penumpang)
            $table->foreignId('dibuat_oleh')->nullable()->constrained('pengguna')->nullOnDelete();   // agen/admin (booking manual)
            $table->string('nama_pemesan', 100);
            $table->string('email', 150)->nullable();
            $table->string('no_hp', 20)->nullable();
            $table->unsignedTinyInteger('jumlah_penumpang');
            $table->unsignedTinyInteger('jumlah_bayi')->default(0);
            $table->unsignedInteger('harga_satuan');
            $table->unsignedInteger('total_harga');
            $table->string('catatan', 200)->nullable();
            $table->enum('status', ['menunggu_pembayaran', 'menunggu_verifikasi', 'lunas', 'ditolak', 'kedaluwarsa', 'dibatalkan'])
                ->default('menunggu_pembayaran');
            $table->enum('status_refund', ['tidak_ada', 'perlu_refund', 'sudah_refund'])->default('tidak_ada');
            $table->dateTime('batas_bayar');
            $table->timestamps();
            $table->index(['jadwal_id', 'tanggal', 'status']);
            $table->index(['pengguna_id', 'status']);
        });

        Schema::create('penumpang', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pemesanan_id')->constrained('pemesanan')->cascadeOnDelete();
            $table->string('nama', 100);
            $table->unsignedSmallInteger('nomor_kursi');
            $table->dateTime('naik_pada')->nullable();       // waktu scan boarding
            $table->foreignId('naik_dicatat_oleh')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pemesanan_id')->constrained('pemesanan')->cascadeOnDelete();
            $table->enum('metode', ['transfer', 'qris', 'setoran_agen']);
            $table->string('file_bukti', 120);              // path di disk privat
            $table->string('nama_file_asli', 150);
            $table->unsignedInteger('ukuran_file');
            $table->string('mime', 60);
            $table->enum('status', ['menunggu', 'disetujui', 'ditolak'])->default('menunggu');
            $table->string('alasan_tolak', 200)->nullable();
            $table->foreignId('diunggah_oleh')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->dateTime('diverifikasi_pada')->nullable();
            $table->foreignId('diverifikasi_oleh')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamps();
            $table->index('status');
        });

        // Riwayat setiap kejadian pada pesanan (untuk timeline & jejak audit).
        Schema::create('log_pemesanan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pemesanan_id')->constrained('pemesanan')->cascadeOnDelete();
            $table->string('aksi', 40);
            $table->string('keterangan', 255)->nullable();
            $table->foreignId('pengguna_id')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('log_pemesanan');
        Schema::dropIfExists('pembayaran');
        Schema::dropIfExists('penumpang');
        Schema::dropIfExists('pemesanan');
    }
};
