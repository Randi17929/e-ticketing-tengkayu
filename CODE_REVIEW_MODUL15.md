# Bukti Pemeriksaan Kode, Kriteria Selesai, & Keamanan (Modul 15)

Dokumen ini merangkum pemeriksaan kualitas akhir (*Definition of Done*), hasil *Code Review* & perapihan kode (*refactor*), serta bukti keamanan dan pengujian ulang sebelum penandaan versi **`v1.0.0-rc1`**.

---

## 1. Daftar Kriteria Selesai (*Definition of Done*)

| Aspek | Kriteria | Status | Bukti Terkait |
| :--- | :--- | :--- | :--- |
| **Fungsi** | Alur inti (cari jadwal, booking online/manual, unggah bukti + reCAPTCHA, verifikasi admin, scan QR boarding, manifes, laporan Excel) berjalan normal dan kasus gagal tertangani. | **LULUS** | `BACKEND_TENGKAYU/app/Services/LayananPemesanan.php`, `FRONTEND_TENGKAYU/src/` |
| **Keamanan** | Validasi server-side, pembatasan peran (`admin`/`agen`/`petugas`/`penumpang`), proteksi CSRF Sanctum, anti-spam reCAPTCHA v2, dan isolasi `.env` + bukti bayar privat. | **LULUS** | `routes/api.php`, `PastikanPeran.php`, `VerifikasiRecaptcha.php`, `deploy_hostinger/` |
| **Pengujian** | Uji sintaks PHP, build produksi React (`tsc -b && vite build`), uji validasi helper pasca-refactor, dan skrip REST Client tersedia. | **LULUS** | `pengujian-hosting.http`, hasil uji di Bagian 3 |
| **Dokumentasi** | README 13 bagian, dokumentasi API aktual, panduan pengguna, log AI, serta panduan instalasi lokal & hosting tertulis lengkap. | **LULUS** | `README.md`, `API_DOCS.md`, `USER_GUIDE.md`, `AI_USAGE_LOG.md` |
| **Publikasi** | Aplikasi aktif online (`https://tengkayutiket.my.id`) dan demo cadangan lokal Laragon + ekspor SQL siap dijalankan. | **LULUS** | `https://tengkayutiket.my.id/up`, `deploy_hostinger/db_tengkayu.sql` |
| **Bukti Proses** | Hasil review, perbaikan sebelum–sesudah, serta catatan penggunaan AI terdokumentasi dan siap di-commit dengan tag `v1.0.0-rc1`. | **LULUS** | Dokumen ini & `AI_USAGE_LOG.md` |

---

## 2. Pemeriksaan Kode (*Code Review*) & Perapihan (*Refactor*)

### Catatan Review yang Spesifik & Ditindaklanjuti (Minimal 3 Komentar)

1. **Duplikasi Logika Validasi Pemesanan (`PesananController.php` & `PesananStafController.php`)**
   - **Lokasi:** `BACKEND_TENGKAYU/app/Http/Controllers/Api/PesananController.php` (`store()`) dan `BACKEND_TENGKAYU/app/Http/Controllers/Api/Staf/PesananStafController.php` (`store()`).
   - **Masalah & Dampak:** Aturan validasi `jadwal_id`, `tanggal`, `penumpang.*` (regex nama), `jumlah_bayi <= jumlah penumpang`, `no_hp`, `catatan`, serta normalisasi spasi nama penumpang ditulis berulang di dua controller. Jika batas/format berubah di satu tempat, sisi lainnya berisiko tidak sinkron.
   - **Saran & Tindak Lanjut (Selesai Diperbaiki):** Mengekstrak fungsi bersama `LayananPemesanan::validasiInputPesanan(Request $request, bool $wajibSetuju = false)` di `BACKEND_TENGKAYU/app/Services/LayananPemesanan.php`, lalu memanggilnya dari kedua controller tanpa mengubah format respons API (`201 Created` / `422 Unprocessable Entity`).

2. **Keamanan Verifikasi Token reCAPTCHA di Sisi Server (`VerifikasiRecaptcha.php`)**
   - **Lokasi:** `BACKEND_TENGKAYU/app/Services/VerifikasiRecaptcha.php` (`verifikasi()`).
   - **Masalah & Dampak:** Validasi *widget* reCAPTCHA di browser saja dapat dilewati apabila penyerang mengirim request `POST /api/pesanan/{kode}/bukti` secara langsung memakai REST Client/curl.
   - **Tindak Lanjut:** Server mewajibkan verifikasi token ke `https://www.google.com/recaptcha/api/siteverify` menggunakan `RECAPTCHA_SECRET_KEY` dengan batas waktu `timeout(8)` dan melempar `ValidationException` (HTTP `422`) jika token kosong, gagal, atau kedaluwarsa.

3. **Struktur Direktori Hosting & Pengalihan Rute SPA/API (`deploy_hostinger/public_html/.htaccess`)**
   - **Lokasi:** `deploy_hostinger/public_html/.htaccess` dan `deploy_hostinger/public_html/laravel.php`.
   - **Masalah & Dampak:** Jika folder Laravel diletakkan di dalam `public_html/`, file `.env` dan bukti transfer berisiko diakses publik; selain itu, header `X-XSRF-TOKEN` pada server LiteSpeed/Apache harus diteruskan secara eksplisit agar Sanctum tidak mengembalikan `419`.
   - **Tindak Lanjut:** Folder `backend/` diisolasi satu tingkat di atas `public_html/`, file `.htaccess` meneruskan `HTTP_X_XSRF_TOKEN` serta mengarahkan rute `^(api|sanctum|up)(/.*)?$` ke `laravel.php`, dan sisa rute diarahkan ke React `index.html`.

---

## 3. Bukti Keamanan & Pengujian (Pola: Sebelum → Perbaikan → Uji Ulang → Hasil)

| Kasus Uji | Kondisi Sebelum | Perbaikan yang Dilakukan | Langkah Uji Ulang | Hasil |
| :--- | :--- | :--- | :--- | :--- |
| **1. Duplikasi Validasi Booking (Refactor)** | Aturan validasi & normalisasi spasi nama penumpang terduplikasi di 2 controller. | Dipusatkan ke `LayananPemesanan::validasiInputPesanan()`. | `php -l` pada 3 file + uji validasi input valid (`"  Muhammad   Randi  "`) dan bayi > dewasa (`jumlah_bayi=2`). | **LULUS** — nama ternormalisasi `["Muhammad Randi"]`; bayi > dewasa ditolak dengan pesan *"Setiap bayi harus didampingi satu penumpang dewasa."* |
| **2. Proteksi CSRF & Pembatasan Peran (RBAC)** | Perlu memastikan endpoint staf tidak bisa ditembus tanpa token CSRF valid atau lintas peran. | Middleware `statefulApi()` Sanctum + `peran:admin` / `peran:admin,petugas` / `peran:admin,agen`. | Eksekusi [pengujian-hosting.http](pengujian-hosting.http): Bagian `1.4`, `1.5`, `6.3`, `6.4`. | **LULUS** — Tanpa login `401`; tanpa `XSRF`/origin valid `419`; `petugas` akses `/api/staf/master/akun` ditolak `403`. |
| **3. Login Google & SSL Hosting (`tengkayutiket.my.id`)** | Browser menampilkan `Error 400: origin_mismatch` dan akses `http://` memblokir `/api/pelabuhan`. | Mendaftarkan `https://tengkayutiket.my.id` di Google Cloud Console (*Authorized JS Origins*) & mengaktifkan SSL Hostinger. | Uji `curl.exe -I https://tengkayutiket.my.id/api/pelabuhan` dan akses melalui browser HTTPS. | **LULUS** — `HTTP/1.1 200 OK`, JSON pelabuhan & jadwal termuat normal. |
| **4. Anti-Spam reCAPTCHA v2** | Key awal berjenis v3 menyebabkan kotak centang v2 gagal dirender di modal pembayaran. | Registrasi kunci **reCAPTCHA v2 Checkbox** baru, pembaruan `.env`, dan penambahan domain `tengkayutiket.my.id` di Google reCAPTCHA Admin. | Uji endpoint `/api/info` (`recaptcha_site_key` v2 aktif) dan modal verifikasi di `/pesanan/:kode/bayar`. | **LULUS** — Key v2 `6LdnXUQu...` aktif di lokal & Hostinger. |
| **5. Build Produksi Frontend** | Perubahan `global.css` untuk responsivitas mobile belum tersinkron ke paket hosting. | Menjalankan `npm run lint` + `npm run build` dan mengemas ulang `deploy_hostinger/public_html.zip`. | Jalankan `npm run lint` dan `tsc -b && vite build`. | **LULUS** — `0 errors`, seluruh bundle `dist/assets/` terpasang di paket Hostinger. |
