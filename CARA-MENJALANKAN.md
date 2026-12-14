# Cara Menjalankan E-Ticketing Speedboat Pelabuhan Tengkayu

Proyek dipisah menjadi dua bagian yang berjalan bersamaan:

```
E-TICKETING-TENGKAYU/
├── BACKEND_TENGKAYU/    Laravel 13 (API + MySQL + login Sanctum)
├── FRONTEND_TENGKAYU/   React + Vite + TypeScript (tampilan sesuai desain)
├── FIGMA DESAIN/        14 desain acuan (alur, jaringan semantik, layar 01–12)
└── CARA-MENJALANKAN.md  file ini
```

## 1. Yang perlu terpasang

| Kebutuhan | Versi | Keterangan |
|---|---|---|
| Laragon | terbaru | Menyediakan PHP, MySQL, Composer, dan terminal |
| PHP | **8.3 atau lebih baru** | Laragon: menu *PHP → Version*. Ekstensi `zip`, `gd`, `pdo_mysql`, `fileinfo`, `openssl` aktif |
| Composer | 2.x | Sudah ada di Laragon |
| Node.js | **22 LTS** (minimal 20.19) | Unduh dari nodejs.org bila belum ada |

## 2. Menjalankan backend (terminal 1)

Buka **Terminal Laragon**, lalu:

```bash
cd E-TICKETING-TENGKAYU/BACKEND_TENGKAYU
composer install
copy .env.example .env          # di Git Bash / Linux: cp .env.example .env
php artisan key:generate
```

Buat database kosong bernama `db_tengkayu` (lewat HeidiSQL Laragon, atau perintah berikut):

```bash
mysql -u root -e "CREATE DATABASE db_tengkayu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
```

Isi tabel, data jadwal resmi, dan data contoh, lalu jalankan server:

```bash
php artisan migrate --seed
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000` (biarkan terminal ini terbuka).

> Ingin mengulang data dari awal? `php artisan migrate:fresh --seed`

## 3. Menjalankan frontend (terminal 2)

```bash
cd E-TICKETING-TENGKAYU/FRONTEND_TENGKAYU
npm install
copy .env.example .env          # isinya alamat backend: BACKEND_URL=http://127.0.0.1:8000
npm run dev
```

Buka **http://localhost:5173** di browser. Semua permintaan `/api` diteruskan otomatis ke backend, jadi tidak perlu mengatur CORS.

## 4. Akun untuk uji coba

**Penumpang** masuk dengan Google. Selama Client ID Google belum diisi, gunakan tombol **"Masuk sebagai Penumpang Uji"** di halaman Masuk (hanya aktif di komputer lokal, otomatis mati saat `APP_ENV=production`).

**Staf** masuk lewat tautan kecil **Portal Admin** di paling bawah menu ☰ (alamat: `/portal/masuk`).

| Peran | Username | Password | Bisa apa |
|---|---|---|---|
| Admin | `admin` | `admin123` | Semua menu: verifikasi bukti, pesanan, pindah jadwal, batal & refund, booking, keberangkatan, scan, manifes, laporan, data master |
| Petugas | `petugas` | `petugas123` | Scan QR boarding dan manifes |
| Agen Mitra | `agen.andalas` | `agen123` | Booking manual (H-0 s.d. H+30) untuk kapalnya, unggah bukti setoran, tunda/batalkan keberangkatan, laporan kapalnya, cetak e-tiket |

Akun agen lain (password semua `agen123`): `agen.anugerah`, `agen.borneoindah`, `agen.delima`, `agen.dewasebakis`, `agen.limexkaltara`, `agen.menarabaru`, `agen.menaragading`, `agen.menarasihol`, `agen.minsen`, `agen.minsenjunior`, `agen.rahayu`, `agen.sadewa`, `agen.sinarbaru`, `agen.sinarbaru7`, `agen.triputri`. Nomor HP agen adalah nomor dummy.

> Ganti password `admin` sebelum dipublikasikan (Data Master → Akun Staf).

Data contoh yang ikut dibuat seeder (kode mengikuti tanggal saat seeder dijalankan):

- `TKY-<besok>-0458`: lunas, e-tiket bisa dibuka
- `TKY-<besok>-1203`: menunggu verifikasi admin (QRIS)
- `TKY-<hari ini>-7711`: lunas untuk hari ini, bisa dicoba di **Scan QR** (ketik kodenya)
- `TKY-<H+10>-5520`: booking Agen Andalas, setoran menunggu konfirmasi admin

## 5. Alur yang bisa didemokan

1. **Penumpang**: Beranda → cari tujuan & tanggal (maks. 7 hari ke depan) → Jadwal Kapal → Detail/Pesan → Masuk → Data Pemesanan → Pembayaran (hitung mundur 15 menit, Transfer/QRIS simulasi, unggah bukti) → Pesanan Saya.
2. **Admin**: Portal → Verifikasi → lihat bukti → **Setujui** (e-tiket terbit) atau **Tolak** dengan alasan (penumpang dapat 15 menit untuk unggah ulang).
3. **Penumpang**: Pesanan Saya → Lihat E-Tiket → Unduh PDF (lewat dialog cetak, pilih "Simpan sebagai PDF").
4. **Petugas**: Scan QR → nyalakan kamera atau ketik kode → Catat Naik. Scan kedua ditolak.
5. **Agen Mitra**: Booking → unggah bukti setoran → admin mengonfirmasi → cetak e-tiket. Keberangkatan → Tunda/Batalkan (penumpang terdampak diberi tahu lewat email).
6. **Admin**: Laporan → filter → **Unduh Excel (.xlsx)**.

Contoh file bukti transfer untuk diunggah: `BACKEND_TENGKAYU/database/data/contoh-bukti.png`.

## 6. Email

Di komputer lokal email **tidak benar-benar dikirim** (`MAIL_MAILER=log`). Isinya bisa dilihat di `BACKEND_TENGKAYU/storage/logs/laravel.log` (cari kata `Subject:`). Saat hosting, ganti pengaturan `MAIL_*` di `.env` dengan SMTP dari penyedia hosting.

## 7. Mengaktifkan login Google (opsional)

1. Buka Google Cloud Console → *APIs & Services → Credentials* → *Create credentials → OAuth client ID* → jenis **Web application**.
2. Pada *Authorized JavaScript origins* tambahkan `http://localhost` dan `http://localhost:5173` (buka situs lewat `localhost`, bukan `127.0.0.1`).
3. Salin Client ID ke `BACKEND_TENGKAYU/.env`:
   ```
   GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
   ```
4. Jalankan `php artisan config:clear`, lalu muat ulang halaman Masuk. Tombol Google akan muncul. Token Google selalu diverifikasi di server.

## 8. Catatan lain

- **Batas waktu bayar**: pesanan yang lewat 15 menit otomatis kedaluwarsa setiap kali data dibuka. Untuk pembersihan berkala tanpa menunggu ada yang membuka halaman, jalankan `php artisan schedule:work` di terminal ketiga (opsional).
- **Tes otomatis backend**: `php artisan test` (9 skenario: alur pesan, batas 1 pesanan, H+7, kedaluwarsa, kapasitas, keberangkatan batal, boarding, pindah jadwal, Excel).
- **File bukti** disimpan privat di `storage/app/private/bukti` dan hanya bisa dibuka staf yang login.

## 9. Saat nanti dipublikasikan (hosting)

Ringkasnya, agar login tetap berjalan, frontend dan backend sebaiknya berada di **domain yang sama**:

- Frontend: `npm run build`, unggah isi folder `dist/` (sudah termasuk `.htaccess` untuk SPA).
- Backend: arahkan `/api` dan `/sanctum` ke folder `public/` Laravel.
- `.env` backend: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` dan `FRONTEND_URL` = domain asli, `SANCTUM_STATEFUL_DOMAINS=domainanda.com`, `SESSION_SECURE_COOKIE=true`, pengaturan `MAIL_*` SMTP.
- Tambahkan domain asli ke *Authorized JavaScript origins* Google.
- Cron hosting: `* * * * * php /path/BACKEND_TENGKAYU/artisan schedule:run`.

## 10. Peta desain → halaman

| Desain | Alamat |
|---|---|
| 01 Beranda | `/` |
| 02 Menu Sidebar | tombol ☰ (Portal Admin di paling bawah) |
| 03 Jadwal Kapal, 04 Rincian Tiket | `/jadwal` (tombol Detail) |
| 05 Data Pemesanan | `/pesan` |
| 06 Pembayaran | `/pesanan/<kode>/bayar` |
| 07 Cek Pesanan → **Pesanan Saya** | `/pesanan`, `/pesanan/<kode>` |
| 08 E-Tiket | `/pesanan/<kode>/tiket` |
| 09 Info Jadwal & Tarif | `/info-jadwal` |
| 10 Panduan Pembayaran | `/panduan-pembayaran` |
| 11 Syarat & Ketentuan | `/syarat-ketentuan` |
| 12 Bantuan CS | `/bantuan` |
| Portal Admin / Agen / Petugas | `/portal` |
