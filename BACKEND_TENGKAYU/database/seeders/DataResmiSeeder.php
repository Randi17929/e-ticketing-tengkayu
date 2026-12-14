<?php

namespace Database\Seeders;

use App\Models\Armada;
use App\Models\Jadwal;
use App\Models\Pelabuhan;
use Illuminate\Database\Seeder;

/** Tujuan, tarif, armada (kapasitas 2024) dan jadwal resmi dari database/data/jadwal_resmi.php */
class DataResmiSeeder extends Seeder
{
    public function run(): void
    {
        foreach (require database_path('data/jadwal_resmi.php') as $rute) {
            $pelabuhan = Pelabuhan::updateOrCreate(['nama' => $rute['nama']], ['label' => $rute['label'], 'tarif' => $rute['tarif'], 'aktif' => true]);

            foreach ($rute['kapal'] as [$nama, $berangkat, $tiba, $dermaga, $kapasitas, $sumber]) {
                $armada = Armada::updateOrCreate(['nama' => $nama], ['kapasitas' => $kapasitas, 'sumber_kapasitas' => $sumber]);
                Jadwal::updateOrCreate(
                    ['armada_id' => $armada->id, 'pelabuhan_id' => $pelabuhan->id, 'waktu_berangkat' => $berangkat.':00'],
                    ['waktu_tiba' => $tiba.':00', 'dermaga' => $dermaga, 'aktif' => true],
                );
            }
        }
    }
}
