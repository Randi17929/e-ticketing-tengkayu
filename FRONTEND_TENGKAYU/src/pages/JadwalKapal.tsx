import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Baris, Gagal, Kosong, Memuat, Modal, useJudul } from '../components/Ui';
import { useInfo } from '../konteks/Info';
import { api } from '../lib/api';
import { durasiSingkat, hariIni, jam, rupiah, tambahHari, tanggalPanjang } from '../lib/format';
import type { JadwalItem } from '../lib/tipe';

const DERMAGA = ['Dermaga 1', 'Dermaga 2', 'Dermaga 3', 'Dermaga 4'];

function bacaLimit(): string {
    try {
        return localStorage.getItem('limit') ?? '5';
    } catch {
        return '5';
    }
}

/** 03 Jadwal Kapal + 04 Rincian Tiket (modal). Data disegarkan otomatis tiap 60 detik (Live). */
export default function JadwalKapal() {
    const info = useInfo();
    const [param] = useSearchParams();
    const hari = hariIni();
    const tujuan = param.get('tujuan') ?? '';
    let tanggal = param.get('tanggal') ?? hari;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < hari) tanggal = hari;
    const lewatBatas = tanggal > tambahHari(hari, info.batas_hari_online);
    const penumpang = Math.min(info.maks_penumpang, Math.max(1, Number(param.get('penumpang')) || 1));

    const [data, setData] = useState<JadwalItem[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [kata, setKata] = useState('');
    const [dermaga, setDermaga] = useState('');
    const [limit, setLimit] = useState(bacaLimit);
    const [detail, setDetail] = useState<JadwalItem | null>(null);

    const judulRute = tujuan ? (data?.[0]?.tujuan_label ?? 'Tujuan pilihan') : 'Semua Tujuan';
    useJudul(`Jadwal Kapal ${judulRute}`);

    const muat = useCallback(
        async (diam = false) => {
            if (!diam) {
                setData(null);
                setGagal('');
            }
            try {
                const q = new URLSearchParams({ tanggal });
                if (tujuan) q.set('tujuan', tujuan);
                const hasil = await api<{ jadwal: JadwalItem[] }>(`/jadwal?${q}`);
                setData(hasil.jadwal);
                setGagal('');
            } catch (e) {
                if (!diam) setGagal(`Gagal memuat data dari server. ${(e as Error).message}`);
            }
        },
        [tanggal, tujuan],
    );

    useEffect(() => {
        void muat();
        const t = window.setInterval(() => {
            if (document.visibilityState === 'visible' && !document.querySelector('dialog[open]')) void muat(true);
        }, 60000);
        return () => window.clearInterval(t);
    }, [muat]);

    const hasil = useMemo(() => {
        const k = kata.trim().toLowerCase();
        return (data ?? []).filter(
            (j) => (!dermaga || j.dermaga === dermaga) && (!k || j.nama.toLowerCase().includes(k) || j.tujuan_label.toLowerCase().includes(k)),
        );
    }, [data, kata, dermaga]);
    const tampil = limit === 'semua' ? hasil : hasil.slice(0, Number(limit));

    const ubahLimit = (v: string) => {
        setLimit(v);
        try {
            localStorage.setItem('limit', v);
        } catch {
            /* abaikan */
        }
    };

    const lencana = (j: JadwalItem) => {
        if (j.status === 'dibatalkan') return <span className="badge badge-danger">Dibatalkan</span>;
        if (j.status === 'ditutup') return <span className="badge badge-muted">Ditutup</span>;
        if (j.status === 'penuh') return <span className="badge badge-muted">Penuh</span>;
        const kelas = j.sisa_kursi <= 10 || j.sisa_kursi < penumpang ? 'badge-warning' : 'badge-success';
        return <span className={`badge ${kelas}`}>Sisa {j.sisa_kursi} kursi</span>;
    };

    const tombolPesan = (j: JadwalItem) => {
        let alasan: string | null = null;
        if (lewatBatas) alasan = 'Via Agen';
        else if (j.status === 'dibatalkan') alasan = 'Dibatalkan';
        else if (j.status === 'penuh') alasan = 'Tidak Tersedia';
        else if (j.status === 'ditutup') alasan = 'Ditutup';
        else if (j.sisa_kursi < penumpang) alasan = 'Kursi Kurang';
        if (alasan) {
            return (
                <button
                    type="button"
                    className="btn btn-sm"
                    disabled
                    title={j.status === 'ditutup' ? `Pemesanan ditutup ${info.tutup_sebelum_berangkat_menit} menit sebelum berangkat` : undefined}
                >
                    {alasan}
                </button>
            );
        }
        const q = new URLSearchParams({ jadwal: String(j.id), tanggal, penumpang: String(penumpang) });
        return (
            <Link className="btn btn-primary btn-sm" to={`/pesan?${q}`} aria-label={`Pesan ${j.nama} pukul ${jam(j.berangkat_efektif)}`}>
                Pesan
            </Link>
        );
    };

    return (
        <main id="konten" className="page">
            <section className="card search-summary" aria-label="Ringkasan pencarian">
                <Ikon nama="ship" />
                <div className="route">
                    <h1>
                        Tarakan (Tengkayu) <Ikon nama="arrow-right" kelas="ic-sm" /> {judulRute}
                    </h1>
                    <p>
                        {tanggalPanjang(tanggal)} · {penumpang} Dewasa
                    </p>
                </div>
                <Link to={`/?${new URLSearchParams({ tujuan, tanggal, penumpang: String(penumpang) })}`} className="btn btn-outline">
                    Ubah Pencarian
                </Link>
            </section>

            {lewatBatas && (
                <Alert jenis="warning" className="mb-1">
                    Pemesanan online hanya untuk {info.batas_hari_online} hari ke depan. Untuk tanggal ini silakan hubungi Agen Mitra kapal (lihat tombol Detail).
                </Alert>
            )}

            <section className="card" aria-labelledby="judul-jadwal">
                <h2 id="judul-jadwal" className="card-title">
                    <Ikon nama="ship" />
                    Jadwal &amp; Ketersediaan Kapal (Live)
                </h2>
                <div className="jadwal-tools">
                    <div className="limit-row">
                        <label htmlFor="limit">Tampilkan:</label>
                        <select id="limit" className="input" value={limit} onChange={(e) => ubahLimit(e.target.value)}>
                            <option value="5">5 item</option>
                            <option value="10">10 item</option>
                            <option value="20">20 item</option>
                            <option value="semua">Semua</option>
                        </select>
                    </div>
                    <div className="field" style={{ margin: 0 }}>
                        <label htmlFor="search">Cari Nama Kapal atau Tujuan:</label>
                        <div className="input-wrap">
                            <Ikon nama="search" />
                            <input
                                id="search"
                                type="search"
                                className="input"
                                placeholder="Ketik nama kapal atau tujuan..."
                                autoComplete="off"
                                value={kata}
                                onChange={(e) => setKata(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="chips" role="group" aria-label="Filter lokasi dermaga">
                        {['', ...DERMAGA].map((d) => (
                            <button key={d || 'semua'} type="button" className="chip" aria-pressed={dermaga === d} onClick={() => setDermaga(d)}>
                                {d || 'Semua Dermaga'}
                            </button>
                        ))}
                    </div>
                    <p className="list-info" aria-live="polite">
                        {data?.length
                            ? `Menampilkan ${tampil.length} dari ${hasil.length} jadwal${hasil.length !== data.length ? ` (total ${data.length})` : ''}.`
                            : ''}
                    </p>
                </div>

                <div className="jadwal-list">
                    {gagal ? (
                        <Gagal pesan={gagal} onUlang={() => void muat()} />
                    ) : !data ? (
                        <Memuat teks="Memuat data jadwal kapal..." />
                    ) : !tampil.length ? (
                        <Kosong pesan={data.length ? 'Data kapal tidak ditemukan. Coba kata kunci atau dermaga lain.' : 'Belum ada jadwal untuk tujuan ini.'} />
                    ) : (
                        tampil.map((j) => (
                            <article key={j.id} className={`jadwal-item${j.status === 'dibatalkan' ? ' dibatalkan' : ''}`}>
                                <div className="jadwal-icon">
                                    <Ikon nama="ship" />
                                </div>
                                <div className="jadwal-kapal">
                                    <h3>{j.nama}</h3>
                                    <p>
                                        {j.dermaga} · Tarakan → {j.tujuan_label}
                                    </p>
                                    {j.keberangkatan?.status === 'ditunda' && (
                                        <p className="badge-keberangkatan">
                                            <span className="badge badge-warning">Ditunda dari {jam(j.berangkat)}</span>
                                        </p>
                                    )}
                                    {j.keberangkatan?.status === 'dibatalkan' && j.keberangkatan.alasan && (
                                        <p className="badge-keberangkatan muted">Alasan: {j.keberangkatan.alasan}</p>
                                    )}
                                </div>
                                <div className="jadwal-mid">
                                    <div className="jadwal-waktu">
                                        <strong>{jam(j.berangkat_efektif)}</strong>
                                        <p>
                                            Tiba {jam(j.tiba)} · {durasiSingkat(j.durasi_menit)}
                                        </p>
                                    </div>
                                    <div>{lencana(j)}</div>
                                    <div className="jadwal-harga">
                                        <strong>{rupiah(j.harga)}</strong>
                                        <p>per orang</p>
                                    </div>
                                </div>
                                <div className="jadwal-aksi">
                                    <button type="button" className="btn btn-outline btn-sm" aria-label={`Detail ${j.nama}`} onClick={() => setDetail(j)}>
                                        Detail
                                    </button>
                                    {tombolPesan(j)}
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </section>

            {detail && (
                <Modal
                    judul="Rincian Tiket"
                    onTutup={() => setDetail(null)}
                    aksi={
                        <button type="button" className="btn btn-primary btn-block" autoFocus onClick={() => setDetail(null)}>
                            OK, Mengerti
                        </button>
                    }
                >
                    <dl className="kv">
                        <Baris label="Nama Kapal">{detail.nama}</Baris>
                        <Baris label="Rute">Tarakan → {detail.tujuan_label}</Baris>
                        <Baris label="Tanggal">{tanggalPanjang(tanggal)}</Baris>
                        <Baris label="Berangkat">
                            {jam(detail.berangkat_efektif)} WITA{detail.keberangkatan?.status === 'ditunda' ? ` (ditunda dari ${jam(detail.berangkat)})` : ''}
                        </Baris>
                        <Baris label="Estimasi Tiba">{jam(detail.tiba)} WITA</Baris>
                        <Baris label="Dermaga">{detail.dermaga}</Baris>
                        <Baris label="Tarif" kelas="accent">
                            {rupiah(detail.harga)} / orang
                        </Baris>
                        <Baris label="Sisa Kursi">
                            {detail.status === 'dibatalkan'
                                ? 'Keberangkatan dibatalkan'
                                : detail.status === 'ditutup'
                                  ? 'Pemesanan ditutup'
                                  : `${detail.sisa_kursi} dari ${detail.kapasitas} kursi`}
                        </Baris>
                        {detail.agen && (
                            <Baris label="Agen Mitra">
                                {detail.agen.nama}
                                {detail.agen.no_hp ? ` · ${detail.agen.no_hp}` : ''}
                            </Baris>
                        )}
                    </dl>
                    <div className="kv-sep">
                        {detail.status === 'dibatalkan' ? (
                            <Alert jenis="danger">Keberangkatan ini dibatalkan{detail.keberangkatan?.alasan ? `: ${detail.keberangkatan.alasan}` : '.'}</Alert>
                        ) : (
                            <Alert jenis="info">Datang 30 menit sebelum keberangkatan untuk proses boarding.</Alert>
                        )}
                    </div>
                </Modal>
            )}
        </main>
    );
}
