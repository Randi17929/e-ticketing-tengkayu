<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * php artisan migrate:fresh --seed
     * - Selalu  : data resmi (tujuan, tarif, armada, jadwal)
     * - Lokal   : ditambah data demo (akun uji per peran + contoh pesanan)
     */
    public function run(): void
    {
        $this->call(DataResmiSeeder::class);

        if (app()->environment('local', 'testing')) {
            $this->call(DemoSeeder::class);
        }
    }
}
