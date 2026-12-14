import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Gagal, Kosong, Memuat, useHitungMundur, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { jam, mmss, rupiah, tanggalPendek } from '../lib/format';
import { KELAS_STATUS, type PesananRingkas } from '../lib/tipe';

function SisaBayar({ detik }: { detik: number }) {
    const sisa = useHitungMundur(detik);
    if (sisa === null || sisa <= 0) return <small>Waktu bayar habis</small>;
    return (
        <small style={{ color: 'var(--danger)', fontWeight: 600 }}>
            Bayar dalam <span className="countdown">{mmss(sisa)}</span>
        </small>
    );
}

/** Pesanan Saya (pengganti Cek Pesanan): semua pesanan milik akun yang login. */
export default function PesananSaya() {
    useJudul('Pesanan Saya');
    const { pengguna } = useSesi();
    const [daftar, setDaftar] = useState<PesananRingkas[] | null>(null);
    const [gagal, setGagal] = useState('');

    const muat = useCallback(async () => {
        setGagal('');
        setDaftar(null);
        try {
            setDaftar(await api<PesananRingkas[]>('/pesanan'));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, []);
    useEffect(() => {
        void muat();
    }, [muat]);

    const perluTindakan = (p: PesananRingkas) => p.status === 'menunggu_pembayaran' || p.status === 'ditolak';

    return (
        <main id="konten" className="page page-narrow">
            <section className="card page-head">
                <div className="page-head-icon">
                    <Ikon nama="ticket" />
                </div>
                <div>
                    <h1>Pesanan Saya</h1>
                    <p>
                        Cek status, upload bukti pembayaran, dan buka e-tiket. Masuk sebagai <strong>{pengguna?.email}</strong>.
                    </p>
                </div>
            </section>

            <section className="card" aria-labelledby="judul-daftar">
                <div className="card-title-row">
                    <h2 id="judul-daftar" className="card-title">
                        <Ikon nama="list" />
                        Daftar Pesanan
                    </h2>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => void muat()}>
                        <Ikon nama="refresh" />
                        Muat Ulang
                    </button>
                </div>
                {gagal ? (
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                ) : !daftar ? (
                    <Memuat teks="Memuat pesanan Anda..." />
                ) : !daftar.length ? (
                    <Kosong pesan="Belum ada pesanan di akun ini." ikon="ticket">
                        <Link to="/" className="btn btn-primary">
                            <Ikon nama="search" />
                            Cari Tiket
                        </Link>
                    </Kosong>
                ) : (
                    <div className="pesanan-list">
                        {daftar.map((p) => (
                            <Link key={p.id} to={`/pesanan/${p.kode_booking}`} className="pesanan-item">
                                <div>
                                    <strong>{p.kode_booking}</strong>
                                    <div>
                                        {p.kapal} · Tarakan → {p.tujuan_label}
                                    </div>
                                    <small>
                                        {tanggalPendek(p.tanggal)} · {jam(p.berangkat)} WITA · {p.jumlah_penumpang} penumpang
                                    </small>
                                </div>
                                <div className="kanan">
                                    <span className={`badge ${KELAS_STATUS[p.status]}`}>{p.status_label}</span>
                                    <strong>{rupiah(p.total_harga)}</strong>
                                    {perluTindakan(p) && p.sisa_detik_bayar !== null && <SisaBayar detik={p.sisa_detik_bayar} />}
                                    {p.status_refund !== 'tidak_ada' && <small>{p.status_refund === 'perlu_refund' ? 'Refund diproses' : 'Dana sudah dikembalikan'}</small>}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
