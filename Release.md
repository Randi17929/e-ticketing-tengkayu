## Release Notes v1.0.0-rc1 (Perubahan Minggu 9–15)
 
### Fitur Baru (Added)
- **Minggu 9–10:** Transisi ke backend PHP + MySQL relasional (`pelabuhan`, `armada`, `jadwal`) dengan *prepared statements*.
- **Minggu 11–12:** Arsitektur penuh **Laravel 13 + Sanctum** (`BACKEND_TENGKAYU/`) dan **React + TypeScript** (`FRONTEND_TENGKAYU/`): Beranda, Jadwal Kapal, Pemesanan Online, E-Tiket QR, serta Portal Staf (Admin, Agen Mitra, Petugas Dermaga).
- **Minggu 13–14:** Penambahan fitur salin rekening virtual, unduh QR QRIS, manajemen akun Petugas & Agen oleh Admin, kontrol fokus kamera Scan QR, serta perbaikan responsif mobile.
- **Minggu 15:** Penyediaan paket *deploy* Hostinger (`deploy_hostinger/`), fallback lokal Laragon (`db_tengkayu.sql`), dan dokumentasi lengkap (`README.md`, `API_DOCS.md`, `USER_GUIDE.md`, `CODE_REVIEW_MODUL15.md`).
 
### Keamanan & Perbaikan (Security & Fixed)
- **Keamanan API & Sesi:** Autentikasi Laravel Sanctum + CSRF (`X-XSRF-TOKEN`), pembatasan hak akses berbasis middleware `peran` (`admin`, `agen`, `petugas`, `penumpang`), serta isolasi `backend/` dan bukti bayar privat di luar `public_html/`.
- **Anti-Spam:** Integrasi **Google reCAPTCHA v2** pada endpoint unggah bukti pembayaran (`VerifikasiRecaptcha.php`).
- **Hosting & OAuth:** Perbaikan `.htaccess` LiteSpeed, aktivasi SSL (`https://tengkayutiket.my.id`), dan pendaftaran origin Google OAuth.
- **Refactor:** Ekstraksi helper validasi bersama `LayananPemesanan::validasiInputPesanan()` tanpa mengubah perilaku API.
 
### Pengujian & Publikasi (Testing & Deployment)
- Verifikasi sintaks PHP (`php -l`), *lint & production build* React (`0 errors`), uji REST Client (`pengujian-hosting.http`), serta publikasi aktif di `https://tengkayutiket.my.id`.
