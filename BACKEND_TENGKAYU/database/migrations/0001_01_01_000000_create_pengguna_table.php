<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Satu tabel untuk semua akun, dibedakan lewat kolom "peran":
     * - penumpang : login dengan Google (google_id), tanpa password
     * - admin, agen, petugas : akun staf dengan username + password, dibuat oleh admin
     */
    public function up(): void
    {
        Schema::create('pengguna', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100);
            $table->string('email', 150)->nullable()->unique();
            $table->string('google_id', 64)->nullable()->unique();
            $table->string('avatar_url', 500)->nullable();
            $table->string('username', 50)->nullable()->unique();
            $table->string('password')->nullable();
            $table->string('no_hp', 20)->nullable();
            $table->enum('peran', ['penumpang', 'admin', 'agen', 'petugas'])->default('penumpang');
            $table->boolean('aktif')->default(true);
            $table->timestamp('terakhir_login')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('pengguna');
    }
};
