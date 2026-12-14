import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Timeline } from '../components/Timeline';
import { Alert, Gagal, Memuat, Modal, Proses, useHitungMundur, useJudul } from '../components/Ui';
import { useToast } from '../konteks/Toast';
import { api, pesanError } from '../lib/api';
import { jam, mmss, penumpangTeks, rupiah, tanggalPendek, waktuLengkap, waktuSingkat } from '../lib/format';
import { KELAS_STATUS, type Pesanan } from '../lib/tipe';

/** 07 Cek Pesanan (versi login): status, tahapan, tombol bayar / upload ulang / e-tiket / batal. */
export default function DetailPesanan() {
    const { kode = '' } = useParams();
    useJudul(`Pesanan ${kode}`);
    const toast = useToast();
    const [p, setP] = useState<Pesanan | null>(null);
    const [gagal, setGagal] = useState('');
    const [konfirmasi, setKonfirmasi] = useState(false);
    const [proses, setProses] = useState(false);

    const muat = useCallback(async () => {
        setGagal('');
        try {
            setP(await api<Pesanan>(`/pesanan/${encodeURIComponent(kode)}`));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [kode]);
    useEffect(() => {
        void muat();
    }, [muat]);

    const sisa = useHitungMundur(p?.bisa_upload ? p.sisa_detik_bayar : null, () => void muat());

    const batalkan = async () => {
        setProses(true);
        try {
            setP(await api<Pesanan>(`/pesanan/${encodeURIComponent(kode)}/batal`, { method: 'POST' }));
            toast('Pesanan dibatalkan dan kursi dilepas.', 'info');
            setKonfirmasi(false);
        } catch (e) {
            toast(pesanError(e), 'danger');
        } finally {
            setProses(false);
        }
    };

    if (gagal) {
        return (
            <main id="konten" className="page page-narrow">
                <Link to="/pesanan" className="back-link">
                    <Ikon nama="arrow-left" />
                    Pesanan Saya
                </Link>
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                </section>
            </main>
        );
    }
    if (!p) {
        return (
            <main id="konten" className="page page-narrow">
                <Memuat teks="Memuat status pesanan..." />
            </main>
        );
    }

    const linkBayar = `/pesanan/${p.kode_booking}/bayar`;
    const kotak = (label: string, nilai: string, aksen = false) => (
        <div className="info-box">
            <small>{label}</small>
            <strong className={aksen ? 'accent' : undefined}>{nilai}</strong>
        </div>
    );

    let catatan = null;
    let aksi = null;
    switch (p.status) {
        case 'menunggu_pembayaran':
            catatan = (
                <Alert jenis="warning" ikon="clock">
                    Selesaikan pembayaran {rupiah(p.total_harga)} dalam <span className="countdown">{mmss(sisa ?? 0)}</span> (batas {waktuLengkap(p.batas_bayar)}),
                    lalu unggah buktinya.
                </Alert>
            );
            aksi = (
                <Link className="btn btn-primary btn-block btn-lg btn-upper" to={linkBayar}>
                    <Ikon nama="upload" />
                    Bayar &amp; Upload Bukti
                </Link>
            );
            break;
        case 'menunggu_verifikasi':
            catatan = (
                <Alert jenis="info" ikon="hourglass">
                    Bukti pembayaran sedang diperiksa admin. Verifikasi paling lama 30 menit pada jam layanan (06.00 - 18.00 WITA). Hasilnya juga dikirim ke email
                    Anda.
                </Alert>
            );
            aksi = (
                <button type="button" className="btn btn-outline btn-block btn-lg" onClick={() => void muat()}>
                    <Ikon nama="refresh" />
                    Muat Ulang Status
                </button>
            );
            break;
        case 'ditolak':
            catatan = (
                <Alert jenis="danger">
                    <strong>Bukti pembayaran ditolak: </strong>
                    {p.pembayaran?.alasan_tolak ?? '-'}. Silakan unggah ulang dalam <span className="countdown">{mmss(sisa ?? 0)}</span> (batas{' '}
                    {waktuLengkap(p.batas_bayar)}).
                </Alert>
            );
            aksi = (
                <Link className="btn btn-primary btn-block btn-lg btn-upper" to={linkBayar}>
                    <Ikon nama="upload" />
                    Upload Ulang Bukti
                </Link>
            );
            break;
        case 'kedaluwarsa':
            catatan = <Alert jenis="danger">Batas waktu pembayaran sudah lewat sehingga kursi dilepas. Silakan buat pesanan baru.</Alert>;
            aksi = (
                <Link className="btn btn-outline btn-block btn-lg" to="/">
                    <Ikon nama="search" />
                    Pesan Tiket Baru
                </Link>
            );
            break;
        case 'dibatalkan':
            catatan = (
                <Alert jenis="danger">
                    Pesanan ini dibatalkan.
                    {p.status_refund === 'perlu_refund' && ' Pengembalian dana sedang diproses admin, hubungi CS bila perlu.'}
                    {p.status_refund === 'sudah_refund' && ' Dana sudah dikembalikan.'}
                </Alert>
            );
            aksi = (
                <Link className="btn btn-outline btn-block btn-lg" to="/">
                    <Ikon nama="search" />
                    Pesan Tiket Baru
                </Link>
            );
            break;
        case 'lunas':
            aksi = (
                <Link className="btn btn-primary btn-block btn-lg btn-upper" to={`/pesanan/${p.kode_booking}/tiket`}>
                    <Ikon nama="ticket" />
                    Lihat E-Tiket
                </Link>
            );
            break;
    }

    return (
        <main id="konten" className="page page-narrow">
            <Link to="/pesanan" className="back-link">
                <Ikon nama="arrow-left" />
                Pesanan Saya
            </Link>
            <section className="card" aria-labelledby="judul-status">
                <h1 id="judul-status" className="card-title">
                    <Ikon nama="ticket" />
                    Pesanan {p.kode_booking}
                </h1>
                <div className="status-head">
                    <span className={`badge ${KELAS_STATUS[p.status]}`}>{p.status_label}</span>
                    <small>Diperbarui {waktuLengkap(p.diperbarui_pada)}</small>
                </div>

                {p.keberangkatan?.status === 'ditunda' && (
                    <Alert jenis="warning" className="mb-1">
                        Keberangkatan <strong>ditunda</strong> dari {jam(p.berangkat_jadwal)} menjadi {jam(p.berangkat)} WITA
                        {p.keberangkatan.alasan ? ` karena ${p.keberangkatan.alasan}` : ''}.
                    </Alert>
                )}
                {p.keberangkatan?.status === 'dibatalkan' && p.status !== 'dibatalkan' && (
                    <Alert jenis="danger" className="mb-1">
                        Keberangkatan ini <strong>dibatalkan</strong>
                        {p.keberangkatan.alasan ? ` karena ${p.keberangkatan.alasan}` : ''}. Admin akan memindahkan tiket Anda ke jadwal lain atau memproses refund.
                    </Alert>
                )}

                <div className="info-grid">
                    {kotak('Kapal', p.kapal)}
                    {kotak('Rute', `Tarakan → ${p.tujuan_label}`)}
                    {kotak('Tanggal & Jam', `${tanggalPendek(p.tanggal)} · ${jam(p.berangkat)} WITA`)}
                    {kotak('Penumpang', penumpangTeks(p.jumlah_penumpang, p.jumlah_bayi))}
                    {kotak('Dermaga', p.dermaga)}
                    {kotak(p.status === 'lunas' ? 'Total Dibayar' : 'Total Pembayaran', rupiah(p.total_harga), true)}
                </div>

                <Timeline p={p} />
                {catatan && <div style={{ marginBottom: '1.25rem' }}>{catatan}</div>}
                {aksi}
                {p.bisa_batal && (
                    <div className="center-link">
                        <button type="button" className="btn-link" style={{ color: 'var(--danger)' }} onClick={() => setKonfirmasi(true)}>
                            <Ikon nama="circle-x" />
                            Batalkan Pesanan
                        </button>
                    </div>
                )}
            </section>

            <section className="card" aria-labelledby="judul-penumpang">
                <h2 id="judul-penumpang" className="card-subtitle">
                    <Ikon nama="users" />
                    Penumpang &amp; Kursi
                </h2>
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th scope="col">No</th>
                                <th scope="col">Nama</th>
                                <th scope="col">Kursi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {p.penumpang.map((x, i) => (
                                <tr key={x.id}>
                                    <td>{i + 1}</td>
                                    <td>{x.nama}</td>
                                    <td>{x.kursi}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {p.jumlah_bayi > 0 && <p className="muted mt-1">+ {p.jumlah_bayi} bayi di bawah 2 tahun (dipangku, tanpa kursi).</p>}
            </section>

            {p.riwayat.length > 0 && (
                <section className="card" aria-labelledby="judul-riwayat">
                    <h2 id="judul-riwayat" className="card-subtitle">
                        <Ikon nama="clock" />
                        Riwayat
                    </h2>
                    <ul className="riwayat">
                        {[...p.riwayat].reverse().map((r, i) => (
                            <li key={i}>
                                <time>{waktuSingkat(r.waktu)}</time>
                                <span>{r.keterangan ?? r.aksi}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {konfirmasi && (
                <Modal
                    judul="Batalkan Pesanan?"
                    ikon="alert"
                    onTutup={() => setKonfirmasi(false)}
                    aksi={
                        <>
                            <button type="button" className="btn btn-outline" onClick={() => setKonfirmasi(false)}>
                                Tidak
                            </button>
                            <button type="button" className="btn btn-danger" disabled={proses} onClick={() => void batalkan()}>
                                <Proses sedang={proses}>Ya, Batalkan</Proses>
                            </button>
                        </>
                    }
                >
                    <p>
                        Pesanan <strong>{p.kode_booking}</strong> akan dibatalkan dan kursi dilepas untuk penumpang lain. Tindakan ini tidak bisa dibatalkan.
                    </p>
                </Modal>
            )}
        </main>
    );
}
