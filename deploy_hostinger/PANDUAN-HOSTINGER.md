# Panduan Hosting di Hostinger (hPanel) — E-Ticketing Speedboat Tengkayu

Struktur ini menempatkan **`backend/` di luar `public_html/`** sehingga file `.env`, kode Laravel, dan folder `storage/app/private/bukti/` 100% aman dari akses browser langsung.

```text
/home/uXXXXXXXXX/domains/domainanda.com/
├── backend/              ← Ekstrak dari backend.zip (DI LUAR public_html)
│   ├── app/ ... vendor/
│   └── .env              ← Edit domain & database di sini
└── public_html/          ← Ekstrak dari public_html.zip (Web Root Hostinger)
    ├── assets/
    ├── index.html
    ├── laravel.php       ← Mengarah ke ../backend/
    └── .htaccess         ← Router LiteSpeed (/api, /sanctum, /up -> laravel.php; sisanya -> React)
```

---

## Langkah Upload di Hostinger hPanel

### 1. Atur Versi PHP ke 8.3 atau 8.4 (Wajib)
- Masuk **hPanel → Advanced → PHP Configuration**.
- Pilih **PHP 8.3** atau **PHP 8.4** (Laravel 13 mewajibkan PHP ≥ 8.3), lalu klik **Update**.
- Di tab **PHP Extensions**, pastikan `pdo_mysql`, `zip`, `gd`, `fileinfo`, `openssl`, `mbstring` aktif.

### 2. Buat Database MySQL & Impor SQL
- Masuk **hPanel → Databases → Management**.
- Buat database & user baru (contoh: `uXXXXXXXXX_tengkayu`) dan catat **Database Name**, **Username**, serta **Password**.
- Klik **Enter phpMyAdmin** di samping database tersebut → tab **Import** → unggah file **`db_tengkayu.sql`** → klik **Import**.

### 3. Upload & Ekstrak File Lewat File Manager (Cepat, Tanpa FileZilla)
- Masuk **hPanel → Files → File Manager**.
- Masuk ke folder **`domains/domainanda.com/`** (satu tingkat **di atas** `public_html`):
  1. Upload **`backend.zip`** ke dalam `domains/domainanda.com/`.
  2. Klik kanan `backend.zip` → **Extract** → ketik nama folder tujuan: **`backend`** → tunggu selesai, lalu hapus `backend.zip`.
     *(Pastikan di dalam `domains/domainanda.com/backend/` langsung berisi `app/`, `bootstrap/`, `vendor/`, `.env`, bukan `backend/backend/`.)*
- Masuk ke folder **`domains/domainanda.com/public_html/`**:
  1. Hapus file bawaan `default.php` jika ada.
  2. Upload **`public_html.zip`** ke dalam `public_html/`.
  3. Klik kanan `public_html.zip` → **Extract** → isi tujuan dengan titik **`.`** → tunggu selesai, lalu hapus `public_html.zip`.
     *(Pastikan di dalam `public_html/` langsung berisi `index.html`, `laravel.php`, `.htaccess`, dan folder `assets/`.)*

### 4. Edit `.env` Sesuai Domain & Database Hostinger
- Buka **`domains/domainanda.com/backend/.env`** di File Manager (klik kanan → Edit), lalu sesuaikan baris berikut:
  ```env
  APP_URL=https://domainanda.com
  FRONTEND_URL=https://domainanda.com
  SANCTUM_STATEFUL_DOMAINS=domainanda.com,www.domainanda.com

  DB_HOST=127.0.0.1
  DB_DATABASE=uXXXXXXXXX_tengkayu
  DB_USERNAME=uXXXXXXXXX_tengkayu
  DB_PASSWORD=password_database_anda
  ```
- Simpan file. *(Jika sudah memasang `GOOGLE_CLIENT_ID`, ubah `APP_ENV=production` dan `LOGIN_UJI=false`.)*

### 5. Aktifkan SSL (HTTPS) & Cron Job (Opsional)
- **SSL**: Di hPanel → **Security → SSL** → pastikan SSL aktif dan nyalakan **Force HTTPS**.
- **Cron Job (pembatalan otomatis pesanan lewat 15 menit)**:
  Masuk **hPanel → Advanced → Cron Jobs** → pilih **Custom** (`* * * * *`), isi perintah:
  ```bash
  /usr/bin/php /home/uXXXXXXXXX/domains/domainanda.com/backend/artisan schedule:run >> /dev/null 2>&1
  ```
  *(Ganti `uXXXXXXXXX` dan `domainanda.com` sesuai path akun Hostinger Anda.)*

### 6. Verifikasi Setelah Online
1. Buka `https://domainanda.com/up` → harus tampil status hijau **Application up** (menandakan PHP & Laravel 13 berjalan).
2. Buka `https://domainanda.com` → halaman Beranda React tampil dengan jadwal kapal dari database.
3. Uji login **Portal Admin** di `https://domainanda.com/portal/masuk` (`admin` / `admin123` — segera ganti password setelah online lewat *Data Master → Akun Staf*).
