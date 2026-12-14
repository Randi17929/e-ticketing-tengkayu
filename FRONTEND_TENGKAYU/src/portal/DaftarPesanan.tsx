import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Gagal, Kosong, Memuat, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { jam, rupiah, tanggalPendek } from '../lib/format';
import { KELAS_STATUS, LABEL_REFUND, type Opsi, type PesananRingkas } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

const STATUS: [string, string][] = [
    ['', 'Semua status'],
    ['menunggu_pembayaran', 'Menunggu Pembayaran'],
    ['menunggu_verifikasi', 'Menunggu Verifikasi'],
    ['lunas', 'Lunas'],
    ['ditolak', 'Ditolak'],
    ['kedaluwarsa', 'Kedaluwarsa'],
    ['dibatalkan', 'Dibatalkan'],
];

/** Daftar pesanan (admin: semua, agen: kapal miliknya). */
export default function DaftarPesanan() {
    useJudul('Data Pesanan');
    const { pengguna } = useSesi();
    const admin = pengguna!.peran === 'admin';
    const navigate = useNavigate();
    const [param, setParam] = useSearchParams();
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const [daftar, setDaftar] = useState<PesananRingkas[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [q, setQ] = useState(param.get('q') ?? '');

    useEffect(() => {
        api<Opsi>('/staf/opsi')
            .then(setOpsi)
            .catch(() => undefined);
    }, []);

    const muat = useCallback(async () => {
        setGagal('');
        setDaftar(null);
        const f = new URLSearchParams();
        for (const k of ['q', 'status', 'kanal', 'tanggal', 'pelabuhan_id', 'refund']) {
            const v = param.get(k);
            if (v) f.set(k, v);
        }
        try {
            setDaftar(await api<PesananRingkas[]>(`/staf/pesanan?${f}`));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [param]);
    useEffect(() => {
        void muat();
    }, [muat]);

    const ubah = (k: string, v: string) => {
        const p = new URLSearchParams(param);
        if (v) p.set(k, v);
        else p.delete(k);
        setParam(p, { replace: true });
    };
    const cari = (e: FormEvent) => {
        e.preventDefault();
        ubah('q', q.trim());
    };

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Data Pesanan" sub={admin ? 'Semua pesanan online dan booking agen.' : 'Pesanan untuk kapal yang Anda pegang.'}>
                <Link to="/portal/booking" className="btn btn-primary btn-sm">
                    <Ikon nama="plus" />
                    Booking Manual
                </Link>
            </JudulPortal>

            <section className="card">
                <form className="toolbar" onSubmit={cari} role="search">
                    <div className="field" style={{ flex: 2 }}>
                        <label htmlFor="q">Cari kode / nama / email / HP</label>
                        <div className="input-wrap">
                            <Ikon nama="search" />
                            <input id="q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="TKY-..., nama pemesan" />
                        </div>
                    </div>
                    <div className="field">
                        <label htmlFor="f-status">Status</label>
                        <select id="f-status" className="input" value={param.get('status') ?? ''} onChange={(e) => ubah('status', e.target.value)}>
                            {STATUS.map(([v, l]) => (
                                <option key={v} value={v}>
                                    {l}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="f-kanal">Kanal</label>
                        <select id="f-kanal" className="input" value={param.get('kanal') ?? ''} onChange={(e) => ubah('kanal', e.target.value)}>
                            <option value="">Semua</option>
                            <option value="online">Online</option>
                            <option value="agen">Agen Mitra</option>
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="f-tanggal">Tgl berangkat</label>
                        <input id="f-tanggal" type="date" className="input" value={param.get('tanggal') ?? ''} onChange={(e) => ubah('tanggal', e.target.value)} />
                    </div>
                    <div className="field">
                        <label htmlFor="f-tujuan">Tujuan</label>
                        <select id="f-tujuan" className="input" value={param.get('pelabuhan_id') ?? ''} onChange={(e) => ubah('pelabuhan_id', e.target.value)}>
                            <option value="">Semua</option>
                            {opsi?.pelabuhan.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    {admin && (
                        <div className="field">
                            <label htmlFor="f-refund">Refund</label>
                            <select id="f-refund" className="input" value={param.get('refund') ?? ''} onChange={(e) => ubah('refund', e.target.value)}>
                                <option value="">-</option>
                                <option value="perlu_refund">Perlu refund</option>
                                <option value="sudah_refund">Sudah refund</option>
                            </select>
                        </div>
                    )}
                    <button type="submit" className="btn btn-primary">
                        Cari
                    </button>
                </form>

                {gagal ? (
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                ) : !daftar ? (
                    <Memuat />
                ) : !daftar.length ? (
                    <Kosong pesan="Tidak ada pesanan yang cocok dengan filter." />
                ) : (
                    <>
                        <p className="list-info">
                            {daftar.length} pesanan{daftar.length >= 300 ? ' (300 terbaru, persempit filter untuk melihat lainnya)' : ''}. Klik baris untuk detail.
                        </p>
                        <div className="table-wrap">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th scope="col">Kode</th>
                                        <th scope="col">Pemesan</th>
                                        <th scope="col">Kapal &amp; Tujuan</th>
                                        <th scope="col">Berangkat</th>
                                        <th scope="col">Kanal</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="num">
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {daftar.map((p) => (
                                        <tr key={p.id} className="clickable" onClick={() => navigate(`/portal/pesanan/${p.id}`)}>
                                            <td>
                                                <Link to={`/portal/pesanan/${p.id}`} onClick={(e) => e.stopPropagation()}>
                                                    {p.kode_booking}
                                                </Link>
                                            </td>
                                            <td>
                                                {p.nama_pemesan}
                                                <br />
                                                <small className="muted">{p.email ?? p.no_hp ?? '-'}</small>
                                            </td>
                                            <td>
                                                {p.kapal}
                                                <br />
                                                <small className="muted">{p.tujuan_label}</small>
                                            </td>
                                            <td>
                                                {tanggalPendek(p.tanggal)}
                                                <br />
                                                <small className="muted">{jam(p.berangkat)} · {p.jumlah_penumpang} org</small>
                                            </td>
                                            <td>{p.kanal === 'online' ? 'Online' : 'Agen'}</td>
                                            <td>
                                                <span className={`badge ${KELAS_STATUS[p.status]}`}>{p.status_label}</span>
                                                {p.status_refund !== 'tidak_ada' && (
                                                    <>
                                                        <br />
                                                        <small className="muted">{LABEL_REFUND[p.status_refund]}</small>
                                                    </>
                                                )}
                                            </td>
                                            <td className="num">{rupiah(p.total_harga)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </main>
    );
}
