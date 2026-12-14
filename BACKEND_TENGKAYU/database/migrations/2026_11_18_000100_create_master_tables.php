<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pelabuhan tujuan. Tarif berlaku per rute (sesuai jadwal resmi Pelabuhan Tengkayu I).
        Schema::create('pelabuhan', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100)->unique();
            $table->string('label', 100)->nullable();       // nama tampilan, mis. "Tideng Pale / KTT"
            $table->unsignedInteger('tarif');               // tarif dewasa per orang (Rupiah)
            $table->boolean('aktif')->default(true);
            $table->timestamps();
        });

        // Armada speedboat. agen_id = akun Agen Mitra yang memegang kapal ini.
        Schema::create('armada', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100)->unique();
            $table->unsignedSmallInteger('kapasitas');
            // resmi_2024 = dari jadwal resmi 2024, nama_mirip = nama sedikit berbeda, perkiraan = median rute
            $table->enum('sumber_kapasitas', ['resmi_2024', 'nama_mirip', 'perkiraan', 'manual'])->default('manual');
            $table->foreignId('agen_id')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamps();
        });

        // Jadwal harian (berulang setiap hari).
        Schema::create('jadwal', function (Blueprint $table) {
            $table->id();
            $table->foreignId('armada_id')->constrained('armada');
            $table->foreignId('pelabuhan_id')->constrained('pelabuhan');
            $table->time('waktu_berangkat');
            $table->time('waktu_tiba');
            $table->string('dermaga', 30);
            $table->boolean('aktif')->default(true);
            $table->timestamps();
            $table->index(['pelabuhan_id', 'waktu_berangkat']);
        });

        // Perubahan keberangkatan untuk satu tanggal (mis. karena cuaca), tanpa mengubah jadwal rutin.
        Schema::create('status_keberangkatan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jadwal_id')->constrained('jadwal')->cascadeOnDelete();
            $table->date('tanggal');
            $table->enum('status', ['ditunda', 'dibatalkan']);
            $table->time('jam_baru')->nullable();           // diisi jika ditunda
            $table->string('alasan', 200);
            $table->foreignId('dibuat_oleh')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamps();
            $table->unique(['jadwal_id', 'tanggal']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('status_keberangkatan');
        Schema::dropIfExists('jadwal');
        Schema::dropIfExists('armada');
        Schema::dropIfExists('pelabuhan');
    }
};
