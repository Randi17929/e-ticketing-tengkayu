# Dokumentasi REST API — E-Ticketing Speedboat Tengkayu

Dokumentasi ini disusun berdasarkan implementasi aktual pada [BACKEND_TENGKAYU/routes/api.php](BACKEND_TENGKAYU/routes/api.php) dan telah diuji menggunakan skrip REST Client [pengujian-hosting.http](pengujian-hosting.http).

- **Base URL Online:** `https://tengkayutiket.my.id`
- **Base URL Lokal:** `http://localhost:8000`
- **Mekanisme Sesi & Keamanan:** Laravel Sanctum (*Cookie/Session*) + proteksi CSRF (`GET /sanctum/csrf-cookie` menghasilkan cookie `XSRF-TOKEN` yang dikirim pada header `X-XSRF-TOKEN` untuk request `POST`/`PUT`/`DELETE`).

---

## 1. Health Check & Publik (Tanpa Login)

| Metode | Endpoint | Tujuan | Hak Akses | Permintaan | Respons Utama | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/up` | Cek kesehatan server Laravel | Publik | — | Halaman/JSON status `Application up` | `200` |
| `GET` | `/sanctum/csrf-cookie` | Inisialisasi cookie sesi & CSRF | Publik | Header `Origin` | Cookie `XSRF-TOKEN` + session | `204` |
| `GET` | `/api/info` | Konfigurasi aplikasi (kunci Google, reCAPTCHA, rekening, CS) | Publik | — | `{"data": {"hari_ini": "...", "rekening": {...}, ...}}` | `200` |
| `GET` | `/api/pelabuhan` | Daftar tujuan pelabuhan & tarif resmi | Publik | — | `{"data": [{"id": 1, "nama": "Pulau Bunyu", ...}]}` | `200` |
| `GET` | `/api/jadwal` | Daftar jadwal kapal per tujuan & tanggal | Publik | `?tanggal=YYYY-MM-DD&tujuan=1` | `{"data": {"tanggal": "...", "jadwal": [...]}}` | `200` / `422` |
| `GET` | `/api/jadwal/{jadwal}` | Detail satu jadwal & sisa kursi | Publik | `?tanggal=YYYY-MM-DD` | `{"data": {...}}` | `200` / `404` |

### Contoh Respons `GET /api/info` (`200 OK`)
```json
{
  "data": {
    "hari_ini": "2026-12-14",
    "batas_hari_online": 7,
    "batas_bayar_online_menit": 15,
    "tutup_sebelum_berangkat_menit": 60,
    "maks_penumpang": 10,
    "rekening": {
      "bank": "Bank Contoh",
      "nomor": "1234 5678 90",
      "atas_nama": "E-Ticketing Tengkayu"
    },
    "google_client_id": "736068599753-...",
    "recaptcha_site_key": "6LdnXUQuAAAAADfANSxvJNk12lolcTefNGCbE-6H",
    "login_uji": false
  }
}
```

---

## 2. Autentikasi (`/api/auth/*`)

| Metode | Endpoint | Tujuan | Hak Akses | Permintaan (JSON) | Respons Utama | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/google` | Login penumpang dengan Google ID Token | Publik (rate limit `login`) | `{"credential": "<id_token>"}` | `{"data": {profil pengguna}}` | `200` / `403` / `422` |
| `POST` | `/api/auth/staf` | Login Admin, Agen Mitra, atau Petugas | Publik (rate limit `login`) | `{"username": "...", "password": "..."}` | `{"data": {profil staf}}` | `200` / `401` / `403` / `419` |
| `GET` | `/api/auth/saya` | Cek profil pengguna dari sesi aktif | Publik | — | `{"data": {profil}}` atau `{"data": null}` | `200` |
| `POST` | `/api/auth/keluar` | Logout & hapus sesi | Terautentikasi / Publik | — | `{"data": null}` | `200` |

### Contoh Permintaan & Respons `POST /api/auth/staf`
**Request:**
```json
{
  "username": "admin",
  "password": "********"
}
```
**Response (`200 OK`):**
```json
{
  "data": {
    "id": 1,
    "nama": "Admin Pelabuhan",
    "username": "admin",
    "peran": "admin"
  }
}
```
**Response Gagal Tanpa Token CSRF (`419`):**
```json
{
  "message": "Sesi halaman kedaluwarsa. Muat ulang halaman lalu coba lagi."
}
```

---

## 3. Pemesanan Penumpang (`/api/pesanan/*`)

Seluruh endpoint berikut membutuhkan sesi login penumpang (`auth:sanctum` + `peran:penumpang`). Tamu tanpa login otomatis ditolak dengan status **`401`**.

| Metode | Endpoint | Tujuan | Hak Akses | Permintaan | Respons Utama | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/pesanan` | Daftar pesanan milik penumpang | `penumpang` | — | `{"data": [...]}` | `200` / `401` |
| `POST` | `/api/pesanan` | Buat pesanan tiket online baru | `penumpang` (rate limit `pesan`) | JSON `jadwal_id`, `tanggal`, `penumpang[]`, `jumlah_bayi`, `no_hp`, `setuju` | `{"data": {detail pesanan & kode_booking}}` | `201` / `422` |
| `GET` | `/api/pesanan/{kode}` | Detail pesanan & QR e-tiket | `penumpang` (pemilik) | — | `{"data": {...}}` | `200` / `404` |
| `POST` | `/api/pesanan/{kode}/bukti` | Unggah bukti bayar + verifikasi reCAPTCHA v2 | `penumpang` (rate limit `pesan`) | `multipart/form-data`: `metode` (`transfer`/`qris`), `bukti` (file), `recaptcha_token` | `{"data": {...}}` | `201` / `422` |
| `POST` | `/api/pesanan/{kode}/batal` | Pembatalan pesanan oleh penumpang | `penumpang` (pemilik) | — | `{"data": {...}}` | `200` / `409` |

---

## 4. Portal Staf (`/api/staf/*`)

Membutuhkan sesi login staf (`auth:sanctum` + `peran:admin,agen,petugas`). Jika peran tidak sesuai, server mengembalikan **`403 Forbidden`**.

| Metode | Endpoint | Tujuan | Hak Akses | Permintaan | Respons Utama | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/staf/ringkasan` | Statistik ringkas dashboard staf | `admin`, `agen`, `petugas` | — | `{"data": {...}}` | `200` / `401` |
| `GET` | `/api/staf/opsi` | Opsi dropdown pelabuhan, armada, agen | `admin`, `agen` | — | `{"data": {"pelabuhan": [...], "armada": [...]}}` | `200` / `403` |
| `GET` | `/api/staf/pesanan` | Daftar pesanan (Agen dibatasi kapalnya) | `admin`, `agen` | `?status=...&kanal=...&tanggal=...&q=...` | `{"data": [...]}` | `200` / `403` |
| `POST` | `/api/staf/pesanan` | Buat booking manual oleh Admin/Agen | `admin`, `agen` | JSON `jadwal_id`, `tanggal`, `penumpang[]`, `jumlah_bayi`, `email`, `no_hp` | `{"data": {...}}` | `201` / `422` |
| `GET` | `/api/staf/pesanan/{pemesanan}` | Detail pesanan staf | `admin`, `agen` | — | `{"data": {...}}` | `200` / `403` / `404` |
| `POST` | `/api/staf/pesanan/{pemesanan}/bukti` | Unggah bukti setoran agen | `admin`, `agen` | `multipart/form-data`: `bukti` | `{"data": {...}}` | `201` / `409` |
| `GET` | `/api/staf/bukti/{pembayaran}` | Unduh/pratinjau file bukti bayar privat | `admin`, `agen` | — | Stream file gambar/PDF (`inline`) | `200` / `403` / `404` |
| `GET` | `/api/staf/keberangkatan` | Jadwal & jumlah pesanan per tanggal | `admin`, `agen` | `?tanggal=YYYY-MM-DD` | `{"data": {"jadwal": [...]}}` | `200` |
| `POST` | `/api/staf/keberangkatan` | Tandai keberangkatan Ditunda / Dibatalkan | `admin`, `agen` | JSON `jadwal_id`, `tanggal`, `status`, `jam_baru`, `alasan` | `{"data": {"id": ..., "pesanan_terdampak": ...}}` | `201` / `403` / `422` |
| `DELETE` | `/api/staf/keberangkatan/{status}` | Pulihkan status keberangkatan normal | `admin`, `agen` | — | `{"data": {"pesanan_terdampak": ...}}` | `200` / `403` |
| `GET` | `/api/staf/laporan` | Laporan penjualan JSON | `admin`, `agen` | `?dari=YYYY-MM-DD&sampai=YYYY-MM-DD` | `{"data": {"ringkasan": {...}, ...}}` | `200` |
| `GET` | `/api/staf/laporan/excel` | Unduh laporan penjualan `.xlsx` | `admin`, `agen` | `?dari=YYYY-MM-DD&sampai=YYYY-MM-DD` | File Excel `.xlsx` | `200` |
| `GET` | `/api/staf/manifes` | Manifes penumpang lunas per keberangkatan | `admin`, `petugas` | `?tanggal=YYYY-MM-DD` | `{"data": {"keberangkatan": [...]}}` | `200` / `403` |
| `POST` | `/api/staf/boarding/periksa` | Verifikasi QR token / kode booking saat boarding | `admin`, `petugas` | JSON `{"token": "..."}` atau `{"kode": "..."}` | `{"data": {"pesanan": {...}, "peringatan": [...]}}` | `200` / `404` / `409` / `422` |
| `POST` | `/api/staf/boarding/naik` | Catat penumpang naik kapal | `admin`, `petugas` | JSON `{"pemesanan_id": 1, "penumpang_ids": [1]}` | `{"data": {"dicatat": 1, ...}}` | `200` / `409` |
| `POST` | `/api/staf/pesanan/{pemesanan}/verifikasi` | Setujui / tolak pembayaran | `admin` | JSON `{"aksi": "setujui\|tolak", "alasan": "..."}` | `{"data": {...}}` | `200` / `403` / `422` |
| `POST` | `/api/staf/pesanan/{pemesanan}/pindah` | Pindah jadwal pesanan | `admin` | JSON `{"jadwal_id": 1, "tanggal": "YYYY-MM-DD"}` | `{"data": {...}}` | `200` / `403` |
| `POST` | `/api/staf/pesanan/{pemesanan}/batal` | Batalkan pesanan oleh admin | `admin` | JSON `{"alasan": "...", "status_refund": "..."}` | `{"data": {...}}` | `200` / `403` |
| `POST` | `/api/staf/pesanan/{pemesanan}/refund` | Perbarui status refund | `admin` | JSON `{"status_refund": "perlu_refund\|sudah_refund"}` | `{"data": {...}}` | `200` / `403` |
| `GET`/`POST`/`PUT` | `/api/staf/master/pelabuhan` | Kelola tujuan pelabuhan & tarif | `admin` | JSON `nama`, `label`, `tarif`, `aktif` | `{"data": ...}` | `200` / `201` / `403` |
| `GET`/`POST`/`PUT` | `/api/staf/master/armada` | Kelola armada speedboat & agen | `admin` | JSON `nama`, `kapasitas`, `agen_id` | `{"data": ...}` | `200` / `201` / `403` |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/staf/master/jadwal` | Kelola jadwal rutin kapal | `admin` | JSON `armada_id`, `pelabuhan_id`, `berangkat`, `tiba`, `dermaga` | `{"data": ...}` | `200` / `201` / `403` |
| `GET`/`POST`/`PUT` | `/api/staf/master/akun` | Kelola akun staf (`admin`, `agen`, `petugas`) | `admin` | JSON `nama`, `username`, `password`, `peran`, `aktif` | `{"data": ...}` | `200` / `201` / `403` |
