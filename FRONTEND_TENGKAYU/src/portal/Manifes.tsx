import { useCallback, useEffect, useState } from 'react';
import { Ikon } from '../components/Ikon';
import { Gagal, Kosong, Memuat, useJudul } from '../components/Ui';
import { api, pesanError } from '../lib/api';
import { hariIni, jam, tanggalPanjang } from '../lib/format';
import type { BarisManifes } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

/** Manifes penumpang lunas per keberangkatan (bisa dicetak). */
export default function Manifes() {
    useJudul('Manifes Penumpang');
    const [tanggal, setTanggal] = useState(hariIni());
    const [data, setData] = useState<BarisManifes[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [buka, setBuka] = useState<number | null>(null);

    const muat = useCallback(async () => {
        setGagal('');
        setData(null);
        try {
            setData((await api<{ keberangkatan: BarisManifes[] }>(`/staf/manifes?tanggal=${tanggal}`)).keberangkatan);
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [tanggal]);
    useEffect(() => {
        void muat();
    }, [muat]);

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Manifes Penumpang" sub={tanggalPanjang(tanggal)}>
                <div className="table-actions no-print">
                    <input type="date" className="input" aria-label="Tanggal" value={tanggal} onChange={(e) => setTanggal(e.target.value || hariIni())} />
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => void muat()}>
                        <Ikon nama="refresh" />
                        Muat Ulang
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                        <Ikon nama="printer" />
                        Cetak
                    </button>
                </div>
            </JudulPortal>
            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                </section>
            ) : !data ? (
                <Memuat />
            ) : !data.length ? (
                <section className="card">
                    <Kosong pesan="Belum ada penumpang lunas untuk tanggal ini." />
                </section>
            ) : (
                data.map((k) => {
                    const persen = k.total ? Math.round((k.sudah_naik / k.total) * 100) : 0;
                    const terbuka = buka === k.jadwal_id;
                    return (
                        <section key={k.jadwal_id} className="card">
                            <div className="card-title-row">
                                <h2 className="card-title">
                                    <Ikon nama="ship" />
                                    {jam(k.berangkat)} · {k.kapal} → {k.tujuan_label}
                                </h2>
                                {k.status && <span className={`badge ${k.status === 'dibatalkan' ? 'badge-danger' : 'badge-warning'}`}>{k.status === 'dibatalkan' ? 'Dibatalkan' : 'Ditunda'}</span>}
                                <button type="button" className="btn btn-outline btn-sm no-print" aria-expanded={terbuka} onClick={() => setBuka(terbuka ? null : k.jadwal_id)}>
                                    {terbuka ? 'Sembunyikan' : 'Lihat penumpang'}
                                </button>
                            </div>
                            <p className="muted" style={{ marginBottom: '.5rem' }}>
                                {k.dermaga} · {k.sudah_naik} dari {k.total} penumpang sudah naik ({persen}%)
                            </p>
                            <div className="progress" role="progressbar" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100} aria-label="Penumpang sudah naik">
                                <span style={{ width: `${persen}%` }} />
                            </div>
                            {(
                                <div className={`table-wrap mt-1 manifes-detail${terbuka ? ' buka' : ''}`}>
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th scope="col">Kursi</th>
                                                <th scope="col">Nama</th>
                                                <th scope="col">Kode Booking</th>
                                                <th scope="col">Naik</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {k.penumpang.map((x) => (
                                                <tr key={x.id}>
                                                    <td>{x.kursi}</td>
                                                    <td>{x.nama}</td>
                                                    <td>{x.kode_booking}</td>
                                                    <td>{x.naik_pada ? <span className="badge badge-success">{jam(x.naik_pada)}</span> : <span className="muted">Belum</span>}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    );
                })
            )}
        </main>
    );
}
