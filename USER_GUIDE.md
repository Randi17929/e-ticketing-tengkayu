# Panduan Pengguna (User Guide) — E-Ticketing Speedboat Pelabuhan Tengkayu

Panduan ini menjelaskan cara menggunakan aplikasi **E-Ticketing Speedboat Pelabuhan Tengkayu** ([https://tengkayutiket.my.id](https://tengkayutiket.my.id)) sesuai peran masing-masing pengguna.

---

## 1. Panduan untuk Penumpang

**Hak Akses:** Publik (cari jadwal) & Penumpang login Google (pesan tiket, bayar, unduh e-tiket).

### Langkah Penggunaan:
1. **Masuk / Login:**
   - Buka [https://tengkayutiket.my.id](https://tengkayutiket.my.id), klik menu **Masuk** (atau tombol login saat memesan).
   - Klik **Login dengan Google** dan pilih akun Google Anda.

   ![Halaman Beranda & Login Google](./gambar/Halaman%20Beranda%20&%20Login%20Google.png)
   *Gambar 1: Halaman Beranda dan opsi Login dengan Google.*
2. **Cari Jadwal Speedboat:**
   - Pada form **Pencarian Tiket Speedboat**, pilih **Ke (Tujuan)** (mis. Pulau Bunyu, Tanjung Selor, Nunukan, Malinau), **Tanggal Berangkat**, dan **Jumlah Penumpang**.
   - Klik **Cari Jadwal** untuk melihat daftar kapal yang tersedia beserta sisa kursi dan tarif.
3. **Isi Data Pemesanan:**
   - Klik **Pilih** pada kapal yang diinginkan → isi nama lengkap penumpang, jumlah bayi (jika ada), nomor WhatsApp, dan centang persetujuan syarat & ketentuan → klik **Lanjut ke Pembayaran**.
4. **Pembayaran & Verifikasi Keamanan:**
   - Pilih metode **Transfer Bank** (klik **Salin Nomor Rekening**) atau **QRIS** (klik **Unduh QR** jika membayar dari galeri aplikasi e-wallet).
   - Unggah foto/PDF bukti pembayaran sebelum batas waktu 15 menit habis.
   - Klik **Kirim Bukti Pembayaran**, lalu centang kotak **"I'm not a robot" (reCAPTCHA v2)** pada pop-up verifikasi keamanan.

   ![Halaman Pembayaran & Verifikasi reCAPTCHA](./gambar/Halaman%20Pembayaran%20&%20Verifikasi%20reCAPTCHA.png)
   *Gambar 2: Halaman Pembayaran beserta verifikasi keamanan reCAPTCHA v2.*
5. **Lihat E-Tiket & Keluar:**
   - Setelah pembayaran diverifikasi **Lunas** oleh Admin, buka menu **Pesanan Saya → Lihat E-Tiket** untuk menampilkan **QR Code** saat naik kapal di dermaga.
   - Klik **Keluar** pada menu profil jika sudah selesai menggunakan perangkat bersama.

---

## 2. Panduan untuk Admin Pelabuhan

**Hak Akses:** Penuh (Verifikasi Pembayaran, Semua Pesanan, Keberangkatan, Laporan Excel, Scan/Manifes, dan Data Master).

1. **Masuk ke Portal Staf:** buka `/portal/masuk`, masukkan username `admin` dan password Anda.
2. **Verifikasi Pembayaran:** buka menu **Verifikasi** → periksa pratinjau bukti bayar → klik **Setujui** (tiket otomatis terbit) atau **Tolak** (wajib isi alasan agar penumpang bisa mengunggah ulang bukti).
3. **Kelola Keberangkatan & Jadwal:** gunakan menu **Keberangkatan** untuk menandai kapal *Ditunda* atau *Dibatalkan* jika ada kendala cuaca, atau **Daftar Pesanan** untuk memindah jadwal / memproses *refund*.
4. **Kelola Data Master & Akun Staf:** buka menu **Data Master** untuk menambah/mengubah tujuan pelabuhan, armada kapal, jadwal rutin, serta membuat akun **Petugas** atau **Agen Mitra** baru.
5. **Unduh Laporan & Keluar:** buka menu **Laporan**, pilih rentang tanggal, lalu klik **Unduh Excel (`.xlsx`)**. Selalu klik **Keluar** setelah selesai bertugas.

   ![Dashboard Admin & Menu Verifikasi Pembayaran](./gambar/Dashboard%20Admin%20&%20Menu%20Verifikasi%20Pembayaran.png)
   *Gambar 3: Tampilan Dashboard Admin dan menu Verifikasi Pembayaran.*

---

## 3. Panduan untuk Agen Mitra

**Hak Akses:** Booking Manual, Daftar Pesanan (khusus kapal yang dipegangnya), Keberangkatan, dan Laporan Penjualan kapal miliknya.

1. **Masuk:** buka `/portal/masuk`, masuk menggunakan akun agen (contoh demo: `agen.andalas`).
2. **Buat Booking Manual:** pilih menu **Booking Manual** → pilih tujuan, tanggal, dan kapal milik Anda → isi data penumpang → simpan.
3. **Unggah Bukti Setoran & Pantau Laporan:** unggah bukti setoran di detail pesanan agar Admin dapat memverifikasi menjadi **Lunas**, lalu pantau rekap penjualan di menu **Laporan**. Klik **Keluar** setelah selesai.

---

## 4. Panduan untuk Petugas Dermaga

**Hak Akses:** Scan QR Boarding dan Manifes Penumpang.

1. **Masuk:** buka `/portal/masuk`, masuk menggunakan akun petugas (`petugas`).
2. **Scan QR E-Tiket saat Boarding:**
   - Buka menu **Scan QR** → arahkan kamera ke QR Code pada e-tiket penumpang (gunakan penggeser **Fokus Kamera** jika kamera HP kurang tajam, atau ketik **Kode Booking** secara manual).
   - Sistem akan memeriksa keaslian QR dan status **Lunas**. Centang penumpang yang hadir lalu klik **Catat Naik Kapal**.
   - Sistem otomatis menolak jika penumpang yang sama di-scan ulang (*scan* ganda).
3. **Cek Manifes & Keluar:** buka menu **Manifes** untuk melihat daftar seluruh penumpang yang sudah naik dan yang belum naik pada tanggal keberangkatan hari ini, lalu klik **Keluar** jika pergantian shift.

   ![Halaman Scan QR](./gambar/Halaman%20Scan%20QR.png)
   *Gambar 4: Halaman Scan QR Boarding untuk Petugas Dermaga.*

   ![Halaman Manifes Penumpang](./gambar/Halaman%20Manifes%20Penumpang.png)
   *Gambar 5: Halaman Manifes Penumpang Lunas.*

---

## 5. Masalah Umum & Solusi

| Masalah yang Ditemui | Penyebab | Solusi |
| :--- | :--- | :--- |
| Muncul pesan *"Tidak dapat terhubung ke server"* di browser | Halaman terbuka lewat `http://` saat SSL aktif, atau server lokal belum berjalan | Pastikan alamat memakai **`https://tengkayutiket.my.id`** (di lokal pastikan MySQL, `php artisan serve`, dan `npm run dev` aktif). |
| Login Google gagal (`origin_mismatch`) | Domain akses belum terdaftar di Google Cloud Console | Pastikan mengakses melalui domain resmi `https://tengkayutiket.my.id` atau `http://localhost:5173`. |
| Pesanan tiba-tiba berstatus *Kedaluwarsa* | Bukti pembayaran tidak dikirim dalam batas 15 menit | Buat pesanan baru; kursi otomatis dilepas kembali agar dapat dipesan ulang. |
| Tidak bisa membuka menu *Data Master* | Login menggunakan akun Petugas atau Agen Mitra | Menu *Data Master* hanya dapat diakses oleh akun dengan peran **Admin**. |

- **Kontak Dukungan (CS Demo):** WhatsApp `0812-0000-1234` | Telepon `(0551) 000-123` | Email `cs@eticketing-tengkayu.id`.
