<?php

/*
 * Data resmi jadwal speedboat Pelabuhan Tengkayu I, Tarakan.
 * - Jadwal & tarif   : PDF "Jadwal Angkutan Speedboat" Pelabuhan Tengkayu I.
 * - Kapasitas kursi  : Jadwal Keberangkatan UPTD Pelabuhan Tengkayu 1 tahun 2024.
 *   sumber_kapasitas: resmi_2024 (nama sama), nama_mirip (nama sedikit beda, jam sama),
 *   perkiraan (tidak ada di data 2024, memakai median kapasitas rute).
 * - Dermaga          : contoh (dummy), tidak tercantum di sumber resmi.
 * - grup_agen        : pengelompokan kapal per agen di PDF; nomor asli tidak disimpan.
 */

return [
    ['nama' => 'Pulau Bunyu', 'label' => null, 'tarif' => 120000, 'kapal' => [
        ['SB. Tri Putri TD 2005', '09:00', '10:00', 'Dermaga 3', 58, 'resmi_2024', 'Tri Putri'],
        ['SB. Sadewa Sebatik II', '10:00', '11:00', 'Dermaga 3', 40, 'perkiraan', 'Sadewa'],
        ['SB. Delima -10', '11:00', '12:15', 'Dermaga 3', 40, 'perkiraan', 'Delima'],
        ['SB. Harapanku Express 03', '12:00', '13:00', 'Dermaga 3', 40, 'resmi_2024', null],
        ['SB. Minsen Express', '14:00', '15:00', 'Dermaga 3', 40, 'resmi_2024', null],
        ['SB. Rahayu Express IV', '15:00', '16:00', 'Dermaga 3', 34, 'resmi_2024', 'Rahayu'],
        ['SB. Harapanku Express', '16:00', '17:00', 'Dermaga 3', 55, 'resmi_2024', 'Menara Gading'],
    ]],
    ['nama' => 'Tanjung Selor', 'label' => null, 'tarif' => 145000, 'kapal' => [
        ['SB. Minsen Express XI', '07:00', '08:30', 'Dermaga 1', 52, 'resmi_2024', 'Minsen'],
        ['SB. Menara Gading 02', '07:25', '08:55', 'Dermaga 2', 69, 'resmi_2024', 'Menara Gading'],
        ['SB. Andalas 04', '07:50', '08:30', 'Dermaga 1', 53, 'resmi_2024', 'Andalas'],
        ['SB. Andalas VII', '08:15', '09:45', 'Dermaga 2', 69, 'resmi_2024', 'Andalas'],
        ['SB. Limex Permai', '08:40', '10:00', 'Dermaga 1', 55, 'resmi_2024', null],
        ['SB. Andalas V', '09:05', '10:35', 'Dermaga 2', 53, 'resmi_2024', null],
        ['SB. Sinar Harapan Family', '09:30', '11:00', 'Dermaga 1', 40, 'nama_mirip', null],
        ['SB. Borneo Indah 02', '09:55', '11:25', 'Dermaga 2', 38, 'resmi_2024', 'Borneo Indah'],
        ['SB. Sinar Baru Express Junior', '10:20', '11:50', 'Dermaga 1', 75, 'resmi_2024', null],
        ['SB. Andalas VI', '10:45', '12:15', 'Dermaga 2', 60, 'resmi_2024', 'Andalas'],
        ['SB. Tri Putri TD Chiclo', '11:10', '15:40', 'Dermaga 1', 56, 'nama_mirip', 'Tri Putri'],
        ['SB. Menara Baru Exp Junior 7', '11:35', '13:05', 'Dermaga 2', 46, 'resmi_2024', 'Menara Baru'],
        ['SB. Kalimantan', '12:00', '13:30', 'Dermaga 1', 50, 'resmi_2024', 'Andalas'],
        ['SB. Andalas 88', '12:25', '13:55', 'Dermaga 2', 53, 'perkiraan', 'Andalas'],
        ['SB. Anugerah Jonan', '12:50', '14:20', 'Dermaga 1', 44, 'resmi_2024', 'Anugerah'],
        ['SB. Tanjung Express', '13:15', '14:45', 'Dermaga 2', 53, 'resmi_2024', null],
        ['SB. Limex Family', '13:40', '15:10', 'Dermaga 1', 62, 'resmi_2024', null],
        ['SB. Gembira 88', '14:05', '15:35', 'Dermaga 2', 56, 'nama_mirip', null],
        ['SB. Limex Kaltara', '14:30', '16:00', 'Dermaga 1', 78, 'resmi_2024', 'Limex Kaltara'],
        ['SB. Sekatak AAA Express', '14:55', '16:25', 'Dermaga 2', 56, 'resmi_2024', null],
        ['SB. Limex Manora', '15:20', '16:50', 'Dermaga 1', 56, 'resmi_2024', null],
        ['SB. Anugerah Mandiri Exp', '15:45', '17:15', 'Dermaga 2', 53, 'perkiraan', 'Anugerah'],
        ['SB. Menara Niklas', '16:10', '17:30', 'Dermaga 1', 37, 'resmi_2024', 'Andalas'],
    ]],
    ['nama' => 'Tideng Pale', 'label' => 'Tideng Pale / KTT', 'tarif' => 235000, 'kapal' => [
        ['SB. Minsen Express XIII', '09:15', '11:45', 'Dermaga 2', 37, 'nama_mirip', 'Minsen'],
        ['SB. Lumba-Lumba Jaya', '11:30', '13:30', 'Dermaga 2', 36, 'resmi_2024', null],
        ['SB. Habibie Expres', '14:00', '16:45', 'Dermaga 2', 37, 'perkiraan', null],
        ['SB. Lestari 2', '15:00', '17:00', 'Dermaga 2', 37, 'perkiraan', null],
    ]],
    ['nama' => 'Sungai Nyamuk', 'label' => null, 'tarif' => 280000, 'kapal' => [
        ['SB. Lestari Benuanta VIP', '08:00', '10:30', 'Dermaga 3', 49, 'perkiraan', null],
        ['SB. Sinar Baru Express V', '09:30', '12:00', 'Dermaga 3', 42, 'nama_mirip', null],
        ['SB. Sadewa Expres Tarakan', '11:30', '14:00', 'Dermaga 3', 49, 'perkiraan', 'Sadewa'],
        ['SB. Sinar Baru Express', '12:30', '15:00', 'Dermaga 3', 49, 'perkiraan', 'Sinar Baru'],
        ['SB. Sadewata\' 02', '14:30', '16:00', 'Dermaga 3', 56, 'resmi_2024', 'Sadewa'],
    ]],
    ['nama' => 'Nunukan', 'label' => null, 'tarif' => 280000, 'kapal' => [
        ['SB. Sadewata 01', '07:15', '10:00', 'Dermaga 4', 75, 'resmi_2024', 'Sadewa'],
        ['SB. Dewa Sebakis Sakti 02', '08:15', '11:00', 'Dermaga 4', 60, 'resmi_2024', 'Dewa Sebakis'],
        ['SB. Menara Sihol Niklas', '09:15', '12:30', 'Dermaga 4', 60, 'perkiraan', 'Menara Sihol'],
        ['SB. Menara Sakay Sihol 21', '10:15', '12:45', 'Dermaga 4', 60, 'perkiraan', 'Sadewa'],
        ['SB. Sinar Baru Exp Junior 2', '11:15', '14:20', 'Dermaga 4', 59, 'resmi_2024', null],
        ['SB. Sinar Baru Express 7', '12:00', '15:00', 'Dermaga 4', 60, 'perkiraan', 'Sinar Baru 7'],
        ['SB. Tri Putri Tunggal Dewi LS', '13:00', '15:30', 'Dermaga 4', 64, 'resmi_2024', 'Tri Putri'],
        ['SB. Minsen Express Junior', '14:00', '16:30', 'Dermaga 4', 40, 'resmi_2024', 'Minsen Junior'],
        ['SB. Paolai Express', '14:30', '17:00', 'Dermaga 4', 78, 'resmi_2024', 'Dewa Sebakis'],
        ['SB. Sadewa Benuanta 02', '15:00', '17:30', 'Dermaga 4', 56, 'nama_mirip', 'Sadewa'],
    ]],
    ['nama' => 'Malinau', 'label' => null, 'tarif' => 310000, 'kapal' => [
        ['SB. New Harapan Baru V', '07:00', '10:00', 'Dermaga 4', 41, 'perkiraan', null],
        ['SB. New Malinau Express 8', '07:30', '10:30', 'Dermaga 4', 40, 'resmi_2024', null],
        ['SB. Malinau Express 88', '08:30', '11:30', 'Dermaga 4', 54, 'resmi_2024', null],
        ['SB. Menara Baru Exp Junior 8', '09:00', '12:00', 'Dermaga 4', 34, 'resmi_2024', 'Menara Gading'],
        ['SB. Harapan Baru Express 03', '10:00', '13:00', 'Dermaga 4', 41, 'perkiraan', null],
        ['SB. Harapan Baru Express', '10:00', '13:00', 'Dermaga 4', 47, 'resmi_2024', null],
        ['SB. Menara Baru Exp Junior II', '11:00', '14:00', 'Dermaga 4', 32, 'resmi_2024', 'Menara Baru'],
        ['SB. Menara Indah', '12:00', '15:00', 'Dermaga 4', 39, 'resmi_2024', 'Anugerah'],
        ['SB. Malinau Express VI', '13:00', '16:00', 'Dermaga 4', 42, 'resmi_2024', 'Minsen'],
        ['SB. Malinau Express 89', '14:00', '17:00', 'Dermaga 4', 41, 'perkiraan', null],
    ]],
    ['nama' => 'Berau', 'label' => null, 'tarif' => 370000, 'kapal' => [
        ['SB. Sri Eva', '11:00', '14:30', 'Dermaga 4', 52, 'perkiraan', 'Sadewa'],
        ['SB. Sadewa Gemilang 01', '11:00', '14:30', 'Dermaga 4', 52, 'perkiraan', null],
    ]],
];
