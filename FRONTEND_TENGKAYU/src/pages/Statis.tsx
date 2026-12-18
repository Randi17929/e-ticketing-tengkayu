import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Gagal, Memuat, useJudul } from '../components/Ui';
import { useInfo } from '../konteks/Info';
import { api, pesanError } from '../lib/api';
import { durasiPanjang, jam, rupiah } from '../lib/format';
import type { Tujuan } from '../lib/tipe';

function KepalaHalaman({ ikon, judul, children }: { ikon: string; judul: string; children: ReactNode }) {
    return (
        <section className="card page-head">
            <div className="page-head-icon">
                <Ikon nama={ikon} />
            </div>
            <div>
                <h1>{judul}</h1>
                <p>{children}</p>
            </div>
        </section>
    );
}

/** 09 Info Jadwal & Tarif Reguler. */
export function InfoJadwal() {
    useJudul('Info Jadwal & Tarif');
    const [data, setData] = useState<Tujuan[] | null>(null);
    const [gagal, setGagal] = useState('');
    const muat = () => {
        setGagal('');
        setData(null);
        api<Tujuan[]>('/pelabuhan')
            .then(setData)
            .catch((e) => setGagal(pesanError(e)));
    };
    useEffect(muat, []);

    return (
        <main id="konten" className="page">
            <KepalaHalaman ikon="calendar" judul="Info Jadwal & Tarif Reguler">
                Tarif resmi sesuai ketentuan Dishub. Jadwal dapat berubah mengikuti cuaca dan kondisi laut.
            </KepalaHalaman>
            <section className="card" aria-labelledby="judul-tabel">
                <h2 id="judul-tabel" className="card-title">
                    <Ikon nama="ship" />
                    Jadwal Keberangkatan dari Pelabuhan Tengkayu
                </h2>
                <div className="table-wrap" aria-live="polite">
                    {gagal ? (
                        <Gagal pesan={gagal} onUlang={muat} />
                    ) : !data ? (
                        <Memuat teks="Memuat jadwal & tarif..." />
                    ) : (
                        <table className="table">
                            <caption className="sr-only">Jadwal keberangkatan dan tarif per tujuan</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Tujuan</th>
                                    <th scope="col">Jam Keberangkatan</th>
                                    <th scope="col">Lama Perjalanan</th>
                                    <th scope="col" className="num">
                                        Tarif Dewasa
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((p) => (
                                    <tr key={p.id}>
                                        <th scope="row">
                                            <span className="tujuan">
                                                <Ikon nama="map-pin" />
                                                {p.label}
                                            </span>
                                        </th>
                                        <td className="jam-list">
                                            {p.jam.map(jam).join(', ')}
                                            <br />
                                            <small className="muted">{p.jumlah_jadwal} keberangkatan / hari</small>
                                        </td>
                                        <td className="muted">{durasiPanjang(p.durasi_menit)}</td>
                                        <td className="num price">{rupiah(p.tarif)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                <p className="table-note">
                    <Ikon nama="info" />
                    <span>
                        Sumber: Jadwal Angkutan Speedboat Pelabuhan Tengkayu I, Kota Tarakan. Tarif berlaku untuk penumpang usia 2 tahun ke atas per orang; bayi di
                        bawah 2 tahun gratis (dipangku).
                    </span>
                </p>
                <Link to="/" className="btn btn-primary btn-block btn-lg btn-upper" style={{ marginTop: '1.25rem' }}>
                    <Ikon nama="search" />
                    Cari Tiket Sekarang
                </Link>
            </section>
        </main>
    );
}

/** 10 Panduan Pembayaran. */
export function Panduan() {
    useJudul('Panduan Pembayaran');
    const info = useInfo();
    const langkah: [string, string][] = [
        ['Masuk dengan akun Google', 'Klik tombol Masuk di pojok kanan atas. Email tiket otomatis memakai email akun Google Anda.'],
        ['Pilih jadwal & isi data penumpang', `Cari tiket di Beranda (hari ini s.d. ${info.batas_hari_online} hari ke depan), pilih kapal, lalu isi nama penumpang sesuai KTP.`],
        [
            `Bayar dalam ${info.batas_bayar_online_menit} menit`,
            `Transfer ke ${info.rekening.bank} ${info.rekening.nomor} a.n. ${info.rekening.atas_nama} atau scan QRIS, tepat sesuai total pembayaran.`,
        ],
        ['Upload bukti pembayaran', 'Unggah foto atau PDF bukti di halaman Pembayaran sebelum hitung mundur habis. Setelah terunggah, pesanan tidak akan kedaluwarsa.'],
        [
            'Tunggu verifikasi dan buka e-tiket',
            `Admin memeriksa bukti (maks. 30 menit pada jam layanan). Jika ditolak, Anda punya ${info.batas_bayar_online_menit} menit untuk unggah ulang. Setelah lunas, e-tiket ada di Pesanan Saya dan dikirim ke email.`,
        ],
    ];
    return (
        <main id="konten" className="page">
            <KepalaHalaman ikon="credit-card" judul="Panduan Pembayaran">
                Ikuti langkah berikut agar tiket speedboat Anda cepat terverifikasi.
            </KepalaHalaman>
            <section className="card" aria-labelledby="judul-langkah">
                <h2 id="judul-langkah" className="card-title">
                    <Ikon nama="list" />
                    Langkah Pembayaran
                </h2>
                <ol className="steps">
                    {langkah.map(([j, k], i) => (
                        <li key={j}>
                            <span className="no" aria-hidden="true">
                                {i + 1}
                            </span>
                            <div>
                                <h3>{j}</h3>
                                <p>{k}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <Link to="/pesanan" className="btn btn-success btn-block btn-lg">
                    <Ikon nama="ticket" />
                    Cek Pesanan / Upload Bukti
                </Link>
            </section>
        </main>
    );
}

/** 11 Syarat & Ketentuan Penumpang. */
export function Syarat() {
    useJudul('Syarat & Ketentuan');
    const info = useInfo();
    const butir = [
        'Penumpang wajib membawa KTP / identitas asli yang sesuai dengan data pemesanan.',
        'Anak usia 2 tahun ke atas wajib memiliki tiket sendiri dengan tarif dewasa. Bayi di bawah 2 tahun gratis, dipangku pendamping, dan tidak mendapat kursi.',
        `Pemesanan online dibuka untuk hari ini s.d. ${info.batas_hari_online} hari ke depan dan ditutup ${info.tutup_sebelum_berangkat_menit} menit sebelum keberangkatan. Untuk tanggal lebih jauh, hubungi Agen Mitra kapal.`,
        `Pembayaran wajib diselesaikan dan buktinya diunggah dalam ${info.batas_bayar_online_menit} menit setelah pesanan dibuat. Lewat dari itu pesanan otomatis batal dan kursi dilepas.`,
        'Satu akun hanya dapat memiliki satu pesanan yang belum dibayar pada saat yang sama.',
        'Penumpang hadir di dermaga paling lambat 30 menit sebelum jam keberangkatan. QR e-tiket hanya berlaku untuk satu kali boarding.',
        'Bagasi gratis maksimal 20 kg per penumpang, kelebihan bagasi dikenakan biaya. Dilarang membawa barang berbahaya, mudah terbakar, atau barang ilegal.',
        'Jadwal dapat ditunda atau dibatalkan karena cuaca buruk demi keselamatan. Penumpang terdampak diberi tahu lewat email dan dapat dipindahkan ke jadwal lain tanpa biaya atau mendapat pengembalian dana.',
        'Setiap tiket sudah termasuk asuransi Jasa Raharja.',
    ];
    return (
        <main id="konten" className="page">
            <KepalaHalaman ikon="file-text" judul="Syarat & Ketentuan Penumpang">
                Harap dibaca sebelum melakukan pemesanan tiket speedboat.
            </KepalaHalaman>
            <section className="card" aria-labelledby="judul-ketentuan">
                <h2 id="judul-ketentuan" className="card-title">
                    <Ikon nama="shield" />
                    Ketentuan Umum
                </h2>
                <ol className="terms">
                    {butir.map((b, i) => (
                        <li key={i}>
                            <span className="no" aria-hidden="true">
                                {i + 1}
                            </span>
                            <span>{b}</span>
                        </li>
                    ))}
                </ol>
            </section>
            <section className="card" aria-labelledby="judul-privasi">
                <h2 id="judul-privasi" className="card-title">
                    <Ikon nama="shield" />
                    Kebijakan Privasi & Penggunaan Data Google (Privacy Policy)
                </h2>
                <ol className="terms">
                    {[
                        'Data Accessed (Data yang Diakses): Saat masuk menggunakan Google Sign-In, aplikasi hanya mengakses data profil dasar berupa nama lengkap, alamat email, ID akun Google (sub), dan foto profil.',
                        'Data Usage (Penggunaan Data): Data digunakan untuk autentikasi akun penumpang, identifikasi pemesanan tiket speedboat, pencocokan kepemilikan e-tiket, serta pengiriman pemberitahuan status pemesanan atau jadwal keberangkatan.',
                        'Data Sharing (Pembagian Data): Data pengguna Google tidak dijual, tidak disewakan, dan tidak dibagikan kepada pihak ketiga mana pun di luar kebutuhan operasional pemesanan tiket pada Pelabuhan Tengkayu.',
                        'Data Storage & Protection (Penyimpanan & Perlindungan Data): Data disimpan pada basis data MySQL yang terlindungi dengan koneksi terenkripsi HTTPS (SSL), autentikasi sesi cookie HttpOnly, dan perlindungan CSRF.',
                        `Data Retention & Deletion (Penyimpanan & Penghapusan Data): Data disimpan selama akun dan riwayat pemesanan aktif diperlukan untuk layanan tiket. Pengguna dapat meminta penghapusan akun dan data pribadinya kapan saja dengan menghubungi ${info.kontak_cs.email} atau muhammadrandifebrian01@gmail.com.`,
                    ].map((b, i) => (
                        <li key={i}>
                            <span className="no" aria-hidden="true">
                                {i + 1}
                            </span>
                            <span>{b}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
}

/** 12 Bantuan CS. */
export function Bantuan() {
    useJudul('Bantuan CS');
    const { kontak_cs: cs } = useInfo();
    const wa = `62${cs.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`;
    const tel = `+62${cs.telepon.replace(/\D/g, '').replace(/^0/, '')}`;
    const faq: [string, string][] = [
        ['Berapa lama verifikasi bukti transfer?', 'Paling lama 30 menit pada jam layanan. Status bisa dicek di menu Pesanan Saya dan hasilnya dikirim ke email.'],
        ['Hitung mundur pembayaran habis, apa yang terjadi?', 'Pesanan otomatis batal dan kursi dilepas. Silakan pesan ulang bila kursi masih tersedia.'],
        ['Bagaimana jika kapal batal berangkat karena cuaca?', 'Anda akan menerima email. Tiket dapat dipindahkan ke jadwal lain tanpa biaya atau dana dikembalikan.'],
        ['Apakah e-tiket perlu dicetak?', 'Tidak perlu. Cukup tunjukkan QR code e-tiket dari HP saat boarding.'],
    ];
    return (
        <main id="konten" className="page">
            <KepalaHalaman ikon="phone" judul="Bantuan CS / WhatsApp">
                Tim layanan pelanggan siap membantu setiap hari pukul 06.00 - 18.00 WITA.
            </KepalaHalaman>
            <div className="contact-grid">
                <section className="card contact-card">
                    <div className="contact-icon wa">
                        <Ikon nama="message-circle" kelas="ic-lg" />
                    </div>
                    <h2>WhatsApp CS</h2>
                    <span className="value">{cs.whatsapp}</span>
                    <p>Balasan cepat untuk pertanyaan tiket</p>
                    <a href={`https://wa.me/${wa}`} className="btn btn-success btn-block" target="_blank" rel="noopener noreferrer">
                        Chat WhatsApp
                    </a>
                </section>
                <section className="card contact-card">
                    <div className="contact-icon">
                        <Ikon nama="phone" kelas="ic-lg" />
                    </div>
                    <h2>Telepon Loket</h2>
                    <span className="value">{cs.telepon}</span>
                    <p>Loket Pelabuhan Tengkayu</p>
                    <a href={`tel:${tel}`} className="btn btn-outline btn-block">
                        Telepon Sekarang
                    </a>
                </section>
                <section className="card contact-card">
                    <div className="contact-icon">
                        <Ikon nama="mail" kelas="ic-lg" />
                    </div>
                    <h2>Email</h2>
                    <span className="value">{cs.email}</span>
                    <p>Untuk keluhan dan pembatalan</p>
                    <a href={`mailto:${cs.email}`} className="btn btn-outline btn-block">
                        Kirim Email
                    </a>
                </section>
            </div>
            <section className="card" aria-labelledby="judul-faq">
                <h2 id="judul-faq" className="card-title">
                    <Ikon nama="info" />
                    Pertanyaan yang Sering Diajukan
                </h2>
                <div className="faq">
                    {faq.map(([t, j]) => (
                        <details key={t} open>
                            <summary>
                                {t}
                                <Ikon nama="chevron-down" />
                            </summary>
                            <p>{j}</p>
                        </details>
                    ))}
                </div>
            </section>
        </main>
    );
}

export function TidakDitemukan() {
    useJudul('Halaman Tidak Ditemukan');
    return (
        <main id="konten" className="page page-narrow">
            <section className="card">
                <div className="state">
                    <Ikon nama="search" kelas="ic-xl" />
                    <p>Halaman yang Anda cari tidak ditemukan.</p>
                    <Link to="/" className="btn btn-primary">
                        <Ikon nama="home" />
                        Kembali ke Beranda
                    </Link>
                </div>
            </section>
        </main>
    );
}
