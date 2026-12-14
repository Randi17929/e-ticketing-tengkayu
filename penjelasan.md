# Laporan Case-Project PAS — Interaksi Manusia dan Komputer (IMK)

---

## 1. Identitas & Judul Topik Proyek

| Keterangan | Isi |
| :--- | :--- |
| **Nama** | Muhammad Randi Febrian |
| **NPM** | 2440304003 |
| **Kelas / Angkatan** | A1 / 2024 |
| **Program Studi** | Teknik Komputer — Universitas Borneo Tarakan |
| **Mata Kuliah** | Interaksi Manusia dan Komputer (IMK) |
| **Jenis Tugas** | Case-Project Penilaian Akhir Semester (PAS) |
| **Judul Topik Proyek** | **Perancangan Antarmuka dan Prototipe Sistem Informasi E-Ticketing Speedboat Pelabuhan Tengkayu I Tarakan Berbasis Web (Desktop & Mobile)** |
| **Laman / URL Figma (Share On)** | `[Tempelkan tautan Share Figma Anda di sini — pastikan akses "Anyone with the link can view"]` |
| **Repositori Proyek** | https://github.com/Randi17929/Pemrograman-Web-Randi |

---

## 2. Latar Belakang

Pelabuhan Tengkayu I Tarakan merupakan gerbang utama transportasi laut cepat (*speedboat* reguler) yang menghubungkan Kota Tarakan dengan berbagai wilayah strategis di Kalimantan Utara dan sekitarnya, meliputi **7 rute tujuan resmi**: Pulau Bunyu, Tanjung Selor, Tideng Pale (KTT), Sungai Nyamuk, Nunukan, Malinau, hingga Berau, dengan total **61 jadwal keberangkatan armada reguler** setiap harinya. Tingginya mobilitas masyarakat, pekerja, pelajar, dan wisatawan menjadikan kelancaran layanan pemesanan tiket sebagai kebutuhan vital layanan publik.

Namun, pada kondisi sebelumnya, proses pemesanan tiket dan operasional keberangkatan di pelabuhan masih banyak bergantung pada prosedur konvensional/manual yang menimbulkan berbagai permasalahan bagi pengguna:

1. **Antrean fisik dan ketidakpastian ketersediaan kursi:** Calon penumpang harus datang langsung ke loket pelabuhan atau menghubungi agen satu per satu untuk menanyakan jadwal berangkat, tarif resmi, dan sisa kursi. Pada jam sibuk atau musim libur, penumpang berisiko kehabisan tiket setelah terlanjur datang ke pelabuhan.
2. **Transparansi informasi jadwal dan tarif terbatas:** Informasi jadwal keberangkatan, dermaga, status penundaan akibat cuaca, serta tarif resmi Dinas Perhubungan belum terpusat pada satu antarmuka digital yang mudah diakses dari ponsel maupun komputer.
3. **Proses pembayaran dan pencatatan manifes rawan kesalahan:** Pembayaran manual dan pencatatan penumpang di atas kertas menyulitkan rekapitulasi penjualan, memperlambat verifikasi setoran agen mitra, serta menyulitkan petugas dermaga memastikan penumpang yang naik (*boarding*) sesuai dengan tiket yang sah.
4. **Kebutuhan antarmuka multi-peran yang ramah pengguna:** Operasional pelabuhan melibatkan empat kelompok pengguna berbeda dengan kebutuhan tugas yang spesifik, yaitu **Penumpang**, **Admin Pelabuhan**, **Petugas Dermaga**, dan **Agen Mitra**. Tanpa perancangan antarmuka (*UI*) dan pengalaman pengguna (*UX*) yang terstruktur, sistem berisiko membingungkan pengguna awam maupun memperlambat pekerjaan staf di lapangan.

Berdasarkan permasalahan tersebut, diperlukan pengembangan sistem informasi **E-Ticketing Speedboat Pelabuhan Tengkayu I** berbasis web yang dirancang melalui pendekatan **Interaksi Manusia dan Komputer (IMK)**—dimulai dari penyusunan *wireframe*, *mockup*, hingga *prototipe* interaktif pada Figma dalam versi **Desktop** dan **Mobile**. Dengan perancangan yang terarah dan berpusat pada pengguna (*user-centered design*), proses pencarian jadwal, pemesanan kursi, pembayaran (Transfer Virtual Account & QRIS), penerbitan e-tiket ber-QR, hingga verifikasi admin dan pemindaian *boarding* dapat berlangsung lebih cepat, transparan, modern, dan minim kesalahan.

---

## 3. Tujuan Proyek

Tujuan dari perancangan dan pengembangan topik proyek **Sistem Informasi E-Ticketing Speedboat Pelabuhan Tengkayu I Tarakan** adalah sebagai berikut:

### A. Tujuan Utama (Sesuai Capaian PAS IMK)
1. **Merancang tampilan website agar lebih modern, interaktif, dan informatif:** Menghadirkan antarmuka layanan publik bertema bahari yang bersih (*clean UI*), kontras warna yang nyaman dibaca (mendukung mode terang dan mode gelap), tipografi jelas, serta menyajikan informasi jadwal, dermaga, sisa kursi, tarif resmi, dan status pesanan secara *real-time*.
2. **Mendesain prototipe website menggunakan Figma:** Menyusun tahapan perancangan antarmuka secara sistematis mulai dari **Wireframe** (*low-fidelity*), **Mockup** (*high-fidelity* Desktop & Mobile), hingga **Prototype** interaktif di Figma yang memetakan alur navigasi antar halaman secara utuh.
3. **Memastikan desain mempertimbangkan kemudahan penggunaan (*usability*) dan pengalaman pengguna (*user experience*):** Menerapkan prinsip-prinsip evaluasi IMK agar setiap alur tugas—baik pemesanan tiket oleh penumpang maupun pengelolaan oleh admin—mudah dipelajari (*learnability*), cepat diselesaikan (*efficiency*), dan meminimalkan kesalahan input (*error prevention*).

### B. Tujuan Fungsional Sistem
1. Memudahkan calon penumpang mencari jadwal, membandingkan kapal/dermaga, memesan tiket secara daring (H-0 hingga H+7), dan memperoleh **E-Tiket PDF ber-QR Code** tanpa harus mengantre di loket.
2. Mempermudah proses transaksi melalui fitur **salin nomor Virtual Account / Rekening**, **salin nominal transfer**, serta **unduh gambar QR QRIS (`.png`)** yang langsung terbaca dari galeri aplikasi *mobile banking* atau *e-wallet*.
3. Menyediakan **Portal Staf terintegrasi** bagi **Admin Pelabuhan** (dashboard statistik, verifikasi bukti pembayaran & setoran agen, pindah jadwal/refund, kelola data master serta penambahan akun Petugas & Agen Mitra, dan laporan Excel), **Petugas Dermaga** (Scan QR boarding & manifes), dan **Agen Mitra** (booking manual H-0 s.d. H+30 & unggah bukti setoran).
4. Menyediakan halaman profil perancang (**About Me / Curriculum Vitae**) sebagai bagian dari kelengkapan dokumentasi proyek PAS IMK.

---

## 4. Penerapan Aspek Usability & User Experience (IMK)

Perancangan antarmuka website ini menerapkan prinsip-prinsip utama IMK (*Nielsen's Usability Heuristics* & *User-Centered Design*):

| Prinsip Usability / UX | Penerapan pada Website E-Ticketing Tengkayu |
| :--- | :--- |
| **Visibility of System Status** | Hitung mundur batas waktu bayar 15 menit secara *live*, lencana warna status pesanan (*Menunggu Pembayaran*, *Menunggu Verifikasi*, *Lunas*, *Ditolak*), *timeline* riwayat pesanan, dan angka antrean verifikasi pada tab navigasi Admin. |
| **Efficiency & Flexibility of Use** | Tombol **Salin Nomor VA/Rekening** & **Salin Nominal** sekali klik, tombol **Unduh QR QRIS (.png)** lengkap dengan nominal & kode booking, pintasan **Menu Cepat** pada Dashboard Admin, serta filter dermaga dan filter peran akun. |
| **Error Prevention** | Validasi tanggal otomatis (H-0 s.d. H+7, tutup 60 menit sebelum berangkat), tombol kapal otomatis nonaktif jika kursi penuh, konfirmasi sebelum penghapusan/pembatalan, serta perlindungan agar Admin tidak menonaktifkan akunnya sendiri. |
| **Consistency & Standards** | Sistem warna semantik yang konsisten di seluruh layar Desktop dan Mobile (biru bahari `#0284c7` untuk aksi utama, hijau `#059669` untuk lunas/sukses, kuning `#b45309` untuk menunggu/peringatan, merah `#dc2626` untuk mendesak/batal) serta ikon garis Lucide yang seragam. |
| **Accessibility & Comfort** | Struktur HTML5 semantik (`<header>`, `<nav>`, `<main>`, `<section>`), navigasi keyboard (*focus-visible*), *skip-link*, dukungan **Mode Gelap (*Dark Mode*)**, dan tata letak responsif *mobile-first*. |

---

## 5. Tahapan Perancangan: Wireframe, Mockup, dan Prototipe

Seluruh aset desain vektor `.svg` siap pakai (untuk dilampirkan ke PDF laporan maupun diimpor langsung ke Figma) tersedia di folder `MOCKUP_SVG/` dan referensi desktop awal di `FIGMA DESAIN/`:

1. **Wireframe (*Low-Fidelity*):** Memetakan kerangka struktur halaman, posisi navigasi, kotak gambar ilustrasi, formulir pencarian, dan hierarki tombol tanpa distraksi warna.
2. **Mockup (*High-Fidelity*):** Menerapkan palet warna resmi E-Ticketing Tengkayu, tipografi *Inter*, ikon vektor, komponen kartu, *badge* status, serta data realistis Pelabuhan Tengkayu I pada versi **Desktop (`1440px`)** dan **Mobile (`390×844px`)**.
3. **Prototype (Interaktif di Figma):** Menghubungkan elemen tombol dan navigasi antar layar dalam bingkai perangkat ponsel & desktop agar pengguna dapat menyimulasikan alur pemesanan tiket hingga verifikasi admin secara langsung.

**Lampiran Papan Presentasi:**
- `MOCKUP_SVG/00_Perbandingan_Wireframe_Mockup_Prototype.svg` — Perbandingan visual 3 tahap (Wireframe | Mockup | Prototype).
- `MOCKUP_SVG/00_Overview_Semua_Layar_Mobile.svg` — Ringkasan keseluruhan 16 layar versi Mobile.
- `MOCKUP_SVG/00b_Alur_Website_Dashboard_Admin.svg` — Peta alur website Portal Admin (12 layar, gaya *Prototype Flow* Figma).

---

## 6. Penjelasan Fungsi dan Fitur Setiap Halaman (Panduan Lampiran Screenshot)

Tabel berikut menjelaskan fungsi dan fitur setiap halaman untuk melengkapi **Poin 8 PAS (Screenshot semua halaman beserta penjelasan)**:

### A. Halaman Penumpang & Layanan Publik (01–12)

| No | Nama Halaman | File Mockup Mobile / Desktop | Penjelasan Fungsi & Fitur Utama |
| :-: | :--- | :--- | :--- |
| **01** | **Beranda** | `mobile/01_Beranda.svg` · `FIGMA DESAIN/01 Beranda.png` | Halaman utama berisi *hero banner* "Jelajahi Kaltara", formulir pencarian tiket (asal tetap Pelabuhan Tengkayu, pilihan 7 tujuan, tanggal, jumlah penumpang), pintasan **Layanan Cepat** (Cek Pesanan & Portal Staf), serta daftar **Tarif Reguler Populer**. |
| **02** | **Menu Sidebar** | `mobile/02_Menu_Sidebar.svg` · `FIGMA DESAIN/02 Menu Sidebar.png` | Drawer navigasi geser berisi profil akun penumpang yang sedang login, tautan seluruh halaman informasi (Beranda, Pesanan Saya, Info Jadwal, Panduan, S&K, Bantuan CS, About Me), tombol pengalih **Mode Gelap**, tombol keluar, serta tautan **Portal Admin**. |
| **03** | **Jadwal Kapal** | `mobile/03_Jadwal_Kapal.svg` · `FIGMA DESAIN/03 Jadwal Kapal.png` | Menampilkan daftar speedboat yang tersedia pada rute & tanggal terpilih secara *live*, dilengkapi kolom pencarian kapal, **filter Dermaga 1–4**, jam berangkat–tiba, indikator lencana sisa kursi (hijau/kuning/penuh), tarif, serta tombol **Detail** dan **Pesan**. |
| **04** | **Rincian Tiket** | `mobile/04_Rincian_Tiket.svg` · `FIGMA DESAIN/04 Rincian Tiket.png` | Menampilkan rincian lengkap kapal sebelum pemesanan: rute, tanggal, jam keberangkatan, dermaga, kapasitas & sisa kursi, fasilitas keselamatan (asuransi Jasa Raharja & jaket pelampung), serta total harga transparan. |
| **05** | **Data Pemesanan** | `mobile/05_Data_Pemesanan.svg` · `FIGMA DESAIN/05 Data Pemesanan.png` | Formulir pengisian data pemesan (email otomatis dari akun Google, nomor HP/WhatsApp) dan identitas penumpang sesuai KTP, opsi tambahan bayi (< 2 tahun gratis tanpa kursi), ringkasan pesanan, dan persetujuan Syarat & Ketentuan. |
| **06** | **Pembayaran** | `mobile/06_Pembayaran.svg` · `FIGMA DESAIN/06 Pembayaran.png` | Menampilkan kode booking, total tagihan, **hitung mundur 15 menit**, pilihan metode **Transfer Bank / Virtual Account** (dengan tombol **Salin Nomor** & **Salin Nominal** sekali klik), metode **QRIS** (dengan tombol **Unduh QR QRIS `.png`** untuk galeri m-banking), serta area *drag-and-drop* **Upload Bukti Pembayaran**. |
| **07** | **Pesanan Saya / Cek Pesanan** | `mobile/07_Pesanan_Saya.svg` · `FIGMA DESAIN/07 Cek Pesanan.png` | Halaman pemantauan daftar dan detail pesanan penumpang: status pesanan (*Menunggu Pembayaran*, *Menunggu Verifikasi*, *Lunas*, *Ditolak*, *Selesai*), info kursi & dermaga, **timeline riwayat status**, serta tombol akses langsung ke E-Tiket. |
| **08** | **E-Tiket Speedboat** | `mobile/08_E_Tiket.svg` · `FIGMA DESAIN/08 E-Tiket.png` | Kartu tiket digital resmi setelah pesanan berstatus **Lunas**: menampilkan kode booking, jam berangkat–tiba, nama kapal, dermaga, nomor kursi, daftar penumpang, **QR Code unik untuk boarding**, tombol **Unduh E-Tiket (PDF)**, dan pengingat persiapan keberangkatan. |
| **09** | **Info Jadwal & Tarif** | `mobile/09_Info_Jadwal_Tarif.svg` · `FIGMA DESAIN/09 Info Jadwal dan Tarif.png` | Halaman referensi publik menampilkan tarif resmi Dishub Kaltara untuk seluruh 7 tujuan pelabuhan dari Tengkayu I, estimasi durasi perjalanan, dan jumlah perjalanan harian. |
| **10** | **Panduan Pembayaran** | `mobile/10_Panduan_Pembayaran.svg` · `FIGMA DESAIN/10 Panduan Pembayaran.png` | Panduan 5 langkah bernomor secara runtut mulai dari login Google, pemilihan jadwal, pembayaran dalam 15 menit (VA/QRIS), pengunggahan bukti, hingga verifikasi dan penerbitan e-tiket. |
| **11** | **Syarat & Ketentuan** | `mobile/11_Syarat_Ketentuan.svg` · `FIGMA DESAIN/11 Syarat dan Ketentuan.png` | Menjelaskan aturan layanan pemesanan daring (H-0 s.d. H+7, batas 15 menit bayar), kewajiban identitas KTP saat boarding, kebijakan penundaan cuaca/pindah jadwal/refund, dan keselamatan bagasi. |
| **12** | **Bantuan & Layanan CS** | `mobile/12_Bantuan_CS.svg` · `FIGMA DESAIN/12 Bantuan CS.png` | Menyediakan kanal kontak resmi layanan pelanggan (WhatsApp, Telepon Pelabuhan, Email) beserta daftar pertanyaan umum (**FAQ Accordion**) yang interaktif. |

### B. Halaman Portal Admin & Staf (13–15)

| No | Nama Halaman | File Mockup Mobile / Desktop | Penjelasan Fungsi & Fitur Utama |
| :-: | :--- | :--- | :--- |
| **13** | **Dashboard Admin** | `desktop/13_Dashboard_Admin.svg` · `mobile/13_Dashboard_Admin.svg` | Pusat kendali Admin Pelabuhan: menampilkan navigasi portal dengan lencana jumlah antrean verifikasi, **6 kartu statistik utama** (verifikasi online menunggu, setoran agen menunggu, pendapatan bulan ini, penumpang naik hari ini, pesanan hari ini, perlu refund), **9 kartu Menu Cepat** (termasuk pintasan **Akun Petugas & Agen**), dan tabel **Antrean Verifikasi** terbaru. |
| **14** | **Verifikasi Admin** | `desktop/14_Verifikasi_Admin.svg` · `mobile/14_Verifikasi_Admin.svg` | Antarmuka pemeriksaan bukti pembayaran penumpang online dan setoran agen mitra: daftar antrean terfilter, pratinjau gambar/PDF bukti secara langsung, rincian transaksi, *checklist* pemeriksaan, serta tombol **Setujui & Terbitkan E-Tiket** atau **Tolak Bukti** dengan alasan terstruktur. |
| **15** | **Data Master — Akun Staf** | `desktop/15_Data_Master_Akun_Staf.svg` · `mobile/15_Data_Master_Akun_Staf.svg` | Manajemen data induk (Jadwal Rutin, Armada & Kapasitas, Tujuan & Tarif, dan **Akun Staf**). Khusus tab Akun Staf dilengkapi **Filter Peran**, tombol cepat **+ Tambah Petugas** dan **+ Tambah Agen Mitra**, serta pengelolaan status aktif dan perubahan akun staf. |

### C. Halaman About Me / Curriculum Vitae (16)

| No | Nama Halaman | File Mockup Mobile / Desktop | Penjelasan Fungsi & Fitur Utama |
| :-: | :--- | :--- | :--- |
| **16** | **About Me (CV)** | `desktop/16_About_Me_CV.svg` · `mobile/16_About_Me_CV.svg` | Halaman profil pembuat proyek (memenuhi Poin 6 PAS IMK) yang menyajikan foto profil, nama lengkap, NPM, data diri & kontak, ringkasan profil, riwayat pendidikan, pengalaman proyek/organisasi, daftar keahlian (*skills*), serta tautan portofolio/Figma. |

---

## 7. Data Diri / Curriculum Vitae (Isi Halaman About Me)

*(Lengkapi bagian di dalam tanda `[...]` dan lampirkan pas foto Anda pada versi final laporan PDF serta pada desain Figma `16_About_Me_CV.svg`)*

- **Nama Lengkap:** Muhammad Randi Febrian
- **NPM:** 2440304003
- **Program Studi / Kelas:** Teknik Komputer / Kelas A1 (Angkatan 2024)
- **Institusi:** Universitas Borneo Tarakan
- **Domisili:** Tarakan, Kalimantan Utara
- **Tempat, Tanggal Lahir:** `[Tarakan, DD Bulan YYYY]`
- **Email:** `[email.anda@gmail.com]`
- **No. HP / WhatsApp:** `[08xx-xxxx-xxxx]`
- **GitHub:** https://github.com/Randi17929/Pemrograman-Web-Randi
- **Pendidikan:**
  - S1 Teknik Komputer — Universitas Borneo Tarakan (2024 – Sekarang)
  - `[Nama SMA/SMK Anda]` — `[Jurusan]` (`[Tahun Masuk – Tahun Lulus]`)
- **Pengalaman & Proyek:**
  - **Perancang UI/UX & Pengembang Web — E-Ticketing Speedboat Pelabuhan Tengkayu I (2026):** Merancang *wireframe*, *mockup* desktop & mobile, prototipe Figma, serta implementasi web penuh (React + TypeScript + Laravel + MySQL).
  - `[Tambahkan pengalaman organisasi / kepanitiaan / proyek lain jika ada]`
- **Keahlian (*Skills*):** UI/UX Design (Figma), Wireframing & Prototyping, HTML5 & CSS3, React & TypeScript, Laravel & PHP, MySQL Database, Git & GitHub.
