import { useEffect, useState } from 'react';
import { Ikon } from '../components/Ikon';
import { Gagal, Kosong, Memuat, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { hariIni, rupiah, tanggalPendek } from '../lib/format';
import type { Kelompok, Laporan as TLaporan, Opsi } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

function Grafik({ judul, data }: { judul: string; data: Kelompok[] }) {
    const maks = Math.max(1, ...data.map((d) => d.pendapatan));
    return (
        <section className="card">
            <h2 className="card-subtitle">
                <Ikon nama="list" />
                {judul}
            </h2>
            {!data.length ? (
                <p className="muted">Tidak ada data.</p>
            ) : (
                <ul className="grafik-batang">
                    {data.map((d) => (
                        <li key={d.nama}>
                            <span>
                                {d.nama}
                                <br />
                                <small className="muted">
                                    {d.pesanan} pesanan · {d.penumpang} org
                                </small>
                            </span>
                            <span className="bar" style={{ width: `${(d.pendapatan / maks) * 100}%` }} aria-hidden="true" />
                            <span className="num">{rupiah(d.pendapatan)}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

/** Laporan penjualan (tiket lunas, berdasarkan tanggal keberangkatan) + ekspor Excel. */
export default function Laporan() {
    useJudul('Laporan Penjualan');
    const { pengguna } = useSesi();
    const hari = hariIni();
    const [dari, setDari] = useState(`${hari.slice(0, 8)}01`);
    const [sampai, setSampai] = useState(hari);
    const [tujuan, setTujuan] = useState('');
    const [kapal, setKapal] = useState('');
    const [kanal, setKanal] = useState('');
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const [data, setData] = useState<TLaporan | null>(null);
    const [gagal, setGagal] = useState('');

    useEffect(() => {
        api<Opsi>('/staf/opsi')
            .then(setOpsi)
            .catch(() => undefined);
    }, []);

    const query = () => {
        const q = new URLSearchParams({ dari, sampai });
        if (tujuan) q.set('pelabuhan_id', tujuan);
        if (kapal) q.set('armada_id', kapal);
        if (kanal) q.set('kanal', kanal);
        return q.toString();
    };
    const salahRentang = !dari || !sampai || sampai < dari;

    useEffect(() => {
        if (salahRentang) return;
        setData(null);
        setGagal('');
        api<TLaporan>(`/staf/laporan?${query()}`)
            .then(setData)
            .catch((e) => setGagal(pesanError(e)));
    }, [dari, sampai, tujuan, kapal, kanal]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Laporan Penjualan" sub={pengguna!.peran === 'agen' ? 'Penjualan tiket lunas untuk kapal Anda.' : 'Penjualan tiket lunas semua kanal.'}>
                <a className={`btn btn-success btn-sm${salahRentang ? ' disabled' : ''}`} href={salahRentang ? undefined : `/api/staf/laporan/excel?${query()}`} download aria-disabled={salahRentang}>
                    <Ikon nama="download" />
                    Unduh Excel (.xlsx)
                </a>
            </JudulPortal>

            <section className="card">
                <div className="toolbar">
                    <div className="field">
                        <label htmlFor="l-dari">Dari tanggal</label>
                        <input id="l-dari" type="date" className="input" value={dari} onChange={(e) => setDari(e.target.value)} />
                    </div>
                    <div className="field">
                        <label htmlFor="l-sampai">Sampai tanggal</label>
                        <input id="l-sampai" type="date" className="input" min={dari} value={sampai} onChange={(e) => setSampai(e.target.value)} />
                    </div>
                    <div className="field">
                        <label htmlFor="l-tujuan">Tujuan</label>
                        <select id="l-tujuan" className="input" value={tujuan} onChange={(e) => setTujuan(e.target.value)}>
                            <option value="">Semua</option>
                            {opsi?.pelabuhan.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="l-kapal">Kapal</label>
                        <select id="l-kapal" className="input" value={kapal} onChange={(e) => setKapal(e.target.value)}>
                            <option value="">Semua</option>
                            {opsi?.armada.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.nama}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="l-kanal">Kanal</label>
                        <select id="l-kanal" className="input" value={kanal} onChange={(e) => setKanal(e.target.value)}>
                            <option value="">Semua</option>
                            <option value="online">Online</option>
                            <option value="agen">Agen Mitra</option>
                        </select>
                    </div>
                </div>
                {salahRentang && <p className="field-error">Tanggal akhir harus sama atau setelah tanggal awal.</p>}
            </section>

            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} />
                </section>
            ) : !data ? (
                !salahRentang && <Memuat />
            ) : (
                <>
                    <div className="stat-grid">
                        <div className="card stat ok">
                            <div className="feature-icon">
                                <Ikon nama="wallet" />
                            </div>
                            <div>
                                <small>Total pendapatan</small>
                                <strong>{rupiah(data.ringkasan.pendapatan)}</strong>
                            </div>
                        </div>
                        <div className="card stat">
                            <div className="feature-icon">
                                <Ikon nama="ticket" />
                            </div>
                            <div>
                                <small>Pesanan lunas</small>
                                <strong>{data.ringkasan.jumlah_pesanan}</strong>
                            </div>
                        </div>
                        <div className="card stat">
                            <div className="feature-icon">
                                <Ikon nama="users" />
                            </div>
                            <div>
                                <small>Penumpang</small>
                                <strong>{data.ringkasan.jumlah_penumpang}</strong>
                            </div>
                        </div>
                    </div>
                    {!data.ringkasan.jumlah_pesanan ? (
                        <section className="card">
                            <Kosong pesan={`Belum ada penjualan lunas ${tanggalPendek(data.filter.dari)} s.d. ${tanggalPendek(data.filter.sampai)}.`} />
                        </section>
                    ) : (
                        <>
                            <div className="verif-grid">
                                <Grafik judul="Per Rute" data={data.per_rute} />
                                <Grafik judul="Per Kapal" data={data.per_kapal.slice(0, 10)} />
                            </div>
                            <div className="verif-grid">
                                <Grafik judul="Per Kanal" data={data.per_kanal} />
                                <section className="card">
                                    <h2 className="card-subtitle">
                                        <Ikon nama="calendar" />
                                        Per Tanggal Keberangkatan
                                    </h2>
                                    <div className="table-wrap">
                                        <table className="table">
                                            <thead>
                                                <tr>
                                                    <th scope="col">Tanggal</th>
                                                    <th scope="col" className="num">
                                                        Pesanan
                                                    </th>
                                                    <th scope="col" className="num">
                                                        Penumpang
                                                    </th>
                                                    <th scope="col" className="num">
                                                        Pendapatan
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[...data.per_hari]
                                                    .sort((a, b) => a.nama.localeCompare(b.nama))
                                                    .map((d) => (
                                                        <tr key={d.nama}>
                                                            <td>{tanggalPendek(d.nama)}</td>
                                                            <td className="num">{d.pesanan}</td>
                                                            <td className="num">{d.penumpang}</td>
                                                            <td className="num">{rupiah(d.pendapatan)}</td>
                                                        </tr>
                                                    ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}
                </>
            )}
        </main>
    );
}
