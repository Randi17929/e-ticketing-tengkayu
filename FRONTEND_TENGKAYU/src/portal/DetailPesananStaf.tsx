import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { KotakRekening } from '../components/AlatBayar';
import { Ikon } from '../components/Ikon';
import { Timeline } from '../components/Timeline';
import { Alert, Baris, Gagal, Memuat, Modal, Proses, useHitungMundur, useJudul } from '../components/Ui';
import { UnggahBukti } from '../components/UnggahBukti';
import { useInfo } from '../konteks/Info';
import { useSesi } from '../konteks/Sesi';
import { useToast } from '../konteks/Toast';
import { api, ApiError, pesanError } from '../lib/api';
import { hariIni, jam, mmss, penumpangTeks, rupiah, tanggalPanjang, tanggalPendek, ukuranFile, waktuLengkap, waktuSingkat } from '../lib/format';
import { KELAS_STATUS, LABEL_REFUND, type JadwalStaf, type Pesanan } from '../lib/tipe';
import { BuktiPreview } from './BuktiPreview';
import { JudulPortal } from './PortalLayout';

const AKTIF = ['menunggu_pembayaran', 'menunggu_verifikasi', 'lunas', 'ditolak'];

/** Detail pesanan untuk staf + tindakan sesuai peran. */
export default function DetailPesananStaf() {
    const { id = '' } = useParams();
    const { pengguna } = useSesi();
    const info = useInfo();
    const admin = pengguna!.peran === 'admin';
    const toast = useToast();
    const [p, setP] = useState<Pesanan | null>(null);
    const [gagal, setGagal] = useState('');
    const [modal, setModal] = useState<'' | 'pindah' | 'batal'>('');
    useJudul(p ? `Pesanan ${p.kode_booking}` : 'Detail Pesanan');

    const muat = useCallback(async () => {
        setGagal('');
        try {
            setP(await api<Pesanan>(`/staf/pesanan/${encodeURIComponent(id)}`));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [id]);
    useEffect(() => {
        void muat();
    }, [muat]);

    const sisa = useHitungMundur(p?.bisa_upload ? p.sisa_detik_bayar : null, () => void muat());

    // ---- Unggah bukti setoran (Agen Mitra) ----
    const [file, setFile] = useState<File | null>(null);
    const [errFile, setErrFile] = useState('');
    const [unggah, setUnggah] = useState(false);
    const kirimSetoran = async () => {
        if (!p) return;
        if (!file) return setErrFile('Pilih foto / PDF bukti setoran terlebih dahulu.');
        const f = new FormData();
        f.append('bukti', file);
        setUnggah(true);
        try {
            setP(await api<Pesanan>(`/staf/pesanan/${p.id}/bukti`, { form: f }));
            setFile(null);
            toast('Bukti setoran terkirim. Menunggu konfirmasi admin.');
        } catch (e) {
            if (e instanceof ApiError && e.errors.bukti) setErrFile(e.errors.bukti);
            else toast(pesanError(e), 'danger');
        } finally {
            setUnggah(false);
        }
    };

    const ubahRefund = async (status: 'perlu_refund' | 'sudah_refund') => {
        if (!p) return;
        try {
            setP(await api<Pesanan>(`/staf/pesanan/${p.id}/refund`, { json: { status_refund: status } }));
            toast('Status refund diperbarui.');
        } catch (e) {
            toast(pesanError(e), 'danger');
        }
    };

    if (gagal) {
        return (
            <main id="konten" className="page admin-page">
                <Link to="/portal/pesanan" className="back-link">
                    <Ikon nama="arrow-left" />
                    Data Pesanan
                </Link>
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                </section>
            </main>
        );
    }
    if (!p) {
        return (
            <main id="konten" className="page admin-page">
                <Memuat />
            </main>
        );
    }

    const kotak = (label: string, nilai: string, aksen = false) => (
        <div className="info-box">
            <small>{label}</small>
            <strong className={aksen ? 'accent' : undefined}>{nilai}</strong>
        </div>
    );
    const bisaSetor = p.kanal === 'agen' && p.bisa_upload;
    const aktif = AKTIF.includes(p.status);

    return (
        <main id="konten" className="page admin-page">
            <Link to="/portal/pesanan" className="back-link">
                <Ikon nama="arrow-left" />
                Data Pesanan
            </Link>
            <JudulPortal judul={p.kode_booking} sub={`${p.kanal === 'online' ? 'Pesanan online' : `Booking Agen Mitra${p.dibuat_oleh ? ` oleh ${p.dibuat_oleh}` : ''}`} · dibuat ${waktuLengkap(p.dibuat_pada)}`}>
                <div className="table-actions">
                    {p.tiket_tersedia && (
                        <Link to={`/portal/pesanan/${p.id}/tiket`} className="btn btn-primary btn-sm">
                            <Ikon nama="printer" />
                            Cetak E-Tiket
                        </Link>
                    )}
                    {admin && p.status === 'menunggu_verifikasi' && (
                        <Link to={`/portal/verifikasi?kanal=${p.kanal}&id=${p.id}`} className="btn btn-success btn-sm">
                            <Ikon nama="circle-check" />
                            Verifikasi
                        </Link>
                    )}
                    {admin && aktif && (
                        <>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal('pindah')}>
                                <Ikon nama="refresh" />
                                Pindah Jadwal
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setModal('batal')}>
                                <Ikon nama="circle-x" />
                                Batalkan
                            </button>
                        </>
                    )}
                </div>
            </JudulPortal>

            <div className="split">
                <section className="card">
                    <div className="status-head">
                        <span className={`badge ${KELAS_STATUS[p.status]}`}>{p.status_label}</span>
                        {p.status_refund !== 'tidak_ada' && <span className="badge badge-warning">{LABEL_REFUND[p.status_refund]}</span>}
                        <small>Diperbarui {waktuLengkap(p.diperbarui_pada)}</small>
                    </div>
                    {p.keberangkatan && (
                        <Alert jenis={p.keberangkatan.status === 'dibatalkan' ? 'danger' : 'warning'} className="mb-1">
                            Keberangkatan {p.keberangkatan.status === 'dibatalkan' ? 'DIBATALKAN' : `ditunda ke ${jam(p.keberangkatan.jam_baru)} WITA`}
                            {p.keberangkatan.alasan ? `: ${p.keberangkatan.alasan}` : ''}.
                            {admin && p.keberangkatan.status === 'dibatalkan' && aktif && ' Pindahkan ke jadwal lain atau batalkan dengan status refund.'}
                        </Alert>
                    )}
                    <div className="info-grid">
                        {kotak('Kapal', p.kapal)}
                        {kotak('Rute', `Tarakan → ${p.tujuan_label}`)}
                        {kotak('Tanggal & Jam', `${tanggalPendek(p.tanggal)} · ${jam(p.berangkat)} WITA`)}
                        {kotak('Penumpang', penumpangTeks(p.jumlah_penumpang, p.jumlah_bayi))}
                        {kotak('Dermaga', p.dermaga)}
                        {kotak('Total', rupiah(p.total_harga), true)}
                    </div>
                    <Timeline p={p} />
                    <dl className="kv">
                        <Baris label="Pemesan">{p.nama_pemesan}</Baris>
                        <Baris label="Email">{p.email ?? '-'}</Baris>
                        <Baris label="No. HP">{p.no_hp ?? '-'}</Baris>
                        {p.catatan && <Baris label="Catatan">{p.catatan}</Baris>}
                        {p.batas_bayar && p.bisa_upload && (
                            <Baris label="Batas bayar">
                                {waktuLengkap(p.batas_bayar)} {sisa !== null && <span className="countdown">({sisa > 3600 ? `${Math.floor(sisa / 3600)} jam lagi` : mmss(sisa)})</span>}
                            </Baris>
                        )}
                    </dl>
                </section>

                <div className="stack">
                    {bisaSetor && (
                        <section className="card card-highlight" aria-labelledby="judul-setor">
                            <h2 id="judul-setor" className="card-subtitle">
                                <Ikon nama="banknote" />
                                Unggah Bukti Setoran
                            </h2>
                            {p.status === 'ditolak' && p.pembayaran?.alasan_tolak && (
                                <Alert jenis="warning" className="mb-1">
                                    Setoran sebelumnya ditolak: {p.pembayaran.alasan_tolak}.
                                </Alert>
                            )}
                            <p className="muted mb-1">
                                Setor {rupiah(p.total_harga)} ke rekening admin, lalu unggah buktinya. Kursi ditahan sampai {waktuLengkap(p.batas_bayar)}.
                            </p>
                            <KotakRekening rekening={info.rekening} total={p.total_harga} kelas="mb-1" />
                            <UnggahBukti file={file} onPilih={setFile} error={errFile} setError={setErrFile} judul="Klik atau tarik bukti setoran ke sini" />
                            <button type="button" className="btn btn-primary btn-block mt-1" disabled={unggah} onClick={() => void kirimSetoran()}>
                                <Proses sedang={unggah} teks="Mengirim...">
                                    <Ikon nama="upload" />
                                    Kirim Bukti Setoran
                                </Proses>
                            </button>
                        </section>
                    )}

                    {admin && p.status === 'dibatalkan' && p.status_refund !== 'tidak_ada' && (
                        <section className="card">
                            <h2 className="card-subtitle">
                                <Ikon nama="wallet" />
                                Status Refund
                            </h2>
                            <p className="muted mb-1">Refund dicatat sebagai status saja (pengembalian uang dilakukan di luar sistem).</p>
                            <div className="aksi-row dua">
                                <button type="button" className={`btn btn-block ${p.status_refund === 'perlu_refund' ? 'btn-primary' : 'btn-outline'}`} onClick={() => void ubahRefund('perlu_refund')}>
                                    Perlu refund
                                </button>
                                <button type="button" className={`btn btn-block ${p.status_refund === 'sudah_refund' ? 'btn-success' : 'btn-outline'}`} onClick={() => void ubahRefund('sudah_refund')}>
                                    Sudah refund
                                </button>
                            </div>
                        </section>
                    )}

                    <section className="card">
                        <h2 className="card-subtitle">
                            <Ikon nama="users" />
                            Penumpang
                        </h2>
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th scope="col">Nama</th>
                                        <th scope="col">Kursi</th>
                                        <th scope="col">Boarding</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {p.penumpang.map((x) => (
                                        <tr key={x.id}>
                                            <td>{x.nama}</td>
                                            <td>{x.kursi}</td>
                                            <td>{x.naik_pada ? <span className="badge badge-success">Naik {jam(x.naik_pada.slice(11, 16))}</span> : <span className="muted">-</span>}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {p.jumlah_bayi > 0 && <p className="muted mt-1">+ {p.jumlah_bayi} bayi (tanpa kursi).</p>}
                    </section>
                </div>
            </div>

            {!!p.riwayat_pembayaran?.length && (
                <section className="card">
                    <h2 className="card-subtitle">
                        <Ikon nama="file-text" />
                        Riwayat Bukti Pembayaran
                    </h2>
                    <div className="verif-grid">
                        <BuktiPreview b={p.riwayat_pembayaran.at(-1)!} />
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th scope="col">Diunggah</th>
                                        <th scope="col">Metode</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">File</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...p.riwayat_pembayaran].reverse().map((b) => (
                                        <tr key={b.id}>
                                            <td>{waktuSingkat(b.diunggah_pada)}</td>
                                            <td>{b.metode === 'qris' ? 'QRIS' : b.metode === 'setoran_agen' ? 'Setoran agen' : 'Transfer'}</td>
                                            <td>
                                                {b.status === 'disetujui' ? 'Disetujui' : b.status === 'ditolak' ? `Ditolak: ${b.alasan_tolak}` : 'Menunggu'}
                                            </td>
                                            <td>
                                                <a href={`/api/staf/bukti/${b.id}`} target="_blank" rel="noopener">
                                                    {ukuranFile(b.ukuran_file)}
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            <section className="card">
                <h2 className="card-subtitle">
                    <Ikon nama="clock" />
                    Riwayat Pesanan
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

            {modal === 'pindah' && <ModalPindah p={p} onTutup={() => setModal('')} onSelesai={(baru) => setP(baru)} />}
            {modal === 'batal' && <ModalBatal p={p} onTutup={() => setModal('')} onSelesai={(baru) => setP(baru)} />}
        </main>
    );
}

function ModalPindah({ p, onTutup, onSelesai }: { p: Pesanan; onTutup: () => void; onSelesai: (p: Pesanan) => void }) {
    const toast = useToast();
    const hari = hariIni();
    const [tanggal, setTanggal] = useState(p.tanggal < hari ? hari : p.tanggal);
    const [jadwal, setJadwal] = useState<JadwalStaf[] | null>(null);
    const [pilih, setPilih] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [proses, setProses] = useState(false);

    useEffect(() => {
        setJadwal(null);
        setPilih(null);
        api<{ jadwal: JadwalStaf[] }>(`/staf/keberangkatan?tanggal=${tanggal}&pelabuhan_id=${p.tujuan_id}`)
            .then((d) => setJadwal(d.jadwal))
            .catch((e) => setError(pesanError(e)));
    }, [tanggal, p.tujuan_id]);

    const simpan = async () => {
        if (!pilih) return setError('Pilih jadwal tujuan.');
        setProses(true);
        setError('');
        try {
            const baru = await api<Pesanan>(`/staf/pesanan/${p.id}/pindah`, { json: { jadwal_id: pilih, tanggal } });
            toast(`Tiket dipindah. Kursi baru: ${baru.penumpang.map((x) => x.kursi).join(', ')}. Pemesan diberi tahu lewat email.`);
            onSelesai(baru);
            onTutup();
        } catch (e) {
            setError(e instanceof ApiError ? (Object.values(e.errors)[0] ?? e.message) : pesanError(e));
            setProses(false);
        }
    };

    return (
        <Modal
            judul="Pindah Jadwal (Tanpa Biaya)"
            ikon="refresh"
            lebar
            onTutup={onTutup}
            aksi={
                <>
                    <button type="button" className="btn btn-outline" onClick={onTutup}>
                        Batal
                    </button>
                    <button type="button" className="btn btn-primary" disabled={proses || !pilih} onClick={() => void simpan()}>
                        <Proses sedang={proses}>Pindahkan</Proses>
                    </button>
                </>
            }
        >
            <p className="mb-1">
                Sekarang: <strong>{p.kapal}</strong> · {tanggalPanjang(p.tanggal)} {jam(p.berangkat)} · {p.jumlah_penumpang} kursi. Hanya ke rute yang sama ({p.tujuan_label}).
            </p>
            <div className="field">
                <label htmlFor="pindah-tanggal">Tanggal baru</label>
                <input id="pindah-tanggal" type="date" className="input" min={hari} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </div>
            {error && (
                <Alert jenis="danger" className="mb-1">
                    {error}
                </Alert>
            )}
            {!jadwal ? (
                <Memuat teks="Memuat jadwal..." />
            ) : (
                <div className="queue" role="radiogroup" aria-label="Pilih jadwal tujuan">
                    {jadwal.map((j) => {
                        const sama = j.id === p.jadwal_id && tanggal === p.tanggal;
                        const tidak = sama || j.status === 'dibatalkan' || j.sisa_kursi < p.jumlah_penumpang;
                        return (
                            <button key={j.id} type="button" role="radio" aria-checked={pilih === j.id} aria-pressed={pilih === j.id} disabled={tidak} onClick={() => setPilih(j.id)}>
                                <strong>
                                    {jam(j.berangkat_efektif)} · {j.nama}
                                </strong>
                                <small>
                                    {sama ? 'Jadwal sekarang' : j.status === 'dibatalkan' ? 'Dibatalkan' : `Sisa ${j.sisa_kursi} kursi`} · {j.dermaga}
                                    {j.status === 'ditutup' ? ' · online sudah ditutup' : ''}
                                </small>
                            </button>
                        );
                    })}
                </div>
            )}
        </Modal>
    );
}

function ModalBatal({ p, onTutup, onSelesai }: { p: Pesanan; onTutup: () => void; onSelesai: (p: Pesanan) => void }) {
    const toast = useToast();
    const [alasan, setAlasan] = useState(p.keberangkatan?.status === 'dibatalkan' ? `Keberangkatan dibatalkan: ${p.keberangkatan.alasan ?? ''}`.trim() : '');
    const [refund, setRefund] = useState<'perlu_refund' | 'sudah_refund'>('perlu_refund');
    const [error, setError] = useState('');
    const [proses, setProses] = useState(false);

    const simpan = async () => {
        if (alasan.trim().length < 5) return setError('Tuliskan alasan pembatalan (min. 5 karakter).');
        setProses(true);
        setError('');
        try {
            const baru = await api<Pesanan>(`/staf/pesanan/${p.id}/batal`, { json: { alasan: alasan.trim(), status_refund: refund } });
            toast('Pesanan dibatalkan. Pemesan diberi tahu lewat email.', 'info');
            onSelesai(baru);
            onTutup();
        } catch (e) {
            setError(e instanceof ApiError ? (Object.values(e.errors)[0] ?? e.message) : pesanError(e));
            setProses(false);
        }
    };

    return (
        <Modal
            judul="Batalkan Pesanan"
            ikon="alert"
            onTutup={onTutup}
            aksi={
                <>
                    <button type="button" className="btn btn-outline" onClick={onTutup}>
                        Kembali
                    </button>
                    <button type="button" className="btn btn-danger" disabled={proses} onClick={() => void simpan()}>
                        <Proses sedang={proses}>Batalkan Pesanan</Proses>
                    </button>
                </>
            }
        >
            <p className="mb-1">
                Kursi <strong>{p.penumpang.map((x) => x.kursi).join(', ')}</strong> akan dilepas. Tindakan ini tidak bisa diurungkan.
            </p>
            <div className="field">
                <label htmlFor="batal-alasan">Alasan</label>
                <textarea id="batal-alasan" className="input" rows={2} maxLength={200} value={alasan} onChange={(e) => setAlasan(e.target.value)} />
            </div>
            {p.status === 'lunas' && (
                <div className="field">
                    <label htmlFor="batal-refund">Status refund</label>
                    <select id="batal-refund" className="input" value={refund} onChange={(e) => setRefund(e.target.value as 'perlu_refund')}>
                        <option value="perlu_refund">Perlu refund (dana belum dikembalikan)</option>
                        <option value="sudah_refund">Sudah refund</option>
                    </select>
                </div>
            )}
            {error && <Alert jenis="danger">{error}</Alert>}
        </Modal>
    );
}
