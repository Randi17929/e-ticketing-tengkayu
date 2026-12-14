import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { HeroKapal } from '../components/HeroKapal';
import { Ikon } from '../components/Ikon';
import { useJudul } from '../components/Ui';
import { useInfo } from '../konteks/Info';
import { api } from '../lib/api';
import { hariIni, rupiah, tambahHari } from '../lib/format';
import type { Tujuan } from '../lib/tipe';

/** 01 Beranda: pencarian tiket, Layanan Cepat, tarif populer. */
export default function Beranda() {
    useJudul('');
    const info = useInfo();
    const navigate = useNavigate();
    const [param] = useSearchParams();
    const hari = hariIni();
    const maks = tambahHari(hari, info.batas_hari_online);

    const [tujuan, setTujuan] = useState<Tujuan[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [ke, setKe] = useState(param.get('tujuan') ?? '');
    const [tanggal, setTanggal] = useState(() => {
        const t = param.get('tanggal') ?? '';
        return /^\d{4}-\d{2}-\d{2}$/.test(t) && t >= hari ? t : hari;
    });
    const [jumlah, setJumlah] = useState(Math.min(10, Math.max(1, Number(param.get('penumpang')) || 1)));
    const [error, setError] = useState<{ tujuan?: string; tanggal?: string }>({});

    useEffect(() => {
        api<Tujuan[]>('/pelabuhan')
            .then(setTujuan)
            .catch((e: Error) => setGagal(e.message));
    }, []);

    const cari = (e: FormEvent) => {
        e.preventDefault();
        const err: typeof error = {};
        if (!ke) err.tujuan = 'Pilih pelabuhan tujuan terlebih dahulu.';
        if (!tanggal || tanggal < hari) err.tanggal = 'Tanggal berangkat tidak boleh sebelum hari ini.';
        else if (tanggal > maks) err.tanggal = `Pemesanan online maksimal ${info.batas_hari_online} hari ke depan. Untuk tanggal lebih jauh, hubungi Agen Mitra.`;
        setError(err);
        if (Object.keys(err).length) {
            document.getElementById(err.tujuan ? 'cari_ke' : 'cari_tanggal')?.focus();
            return;
        }
        navigate(`/jadwal?${new URLSearchParams({ tujuan: ke, tanggal, penumpang: String(jumlah) })}`);
    };

    const populer = [...(tujuan ?? [])].sort((a, b) => b.jumlah_jadwal - a.jumlah_jadwal).slice(0, 4);

    return (
        <main id="konten" className="page">
            <section className="hero" aria-labelledby="judul-hero">
                <div className="hero-text">
                    <h1 id="judul-hero" className="hero-title">
                        Jelajahi Kaltara
                    </h1>
                    <p>Pesan tiket lebih mudah dan cepat.</p>
                </div>
                <div className="hero-art">
                    <HeroKapal />
                </div>
            </section>

            <div className="split">
                <section className="card" aria-labelledby="judul-cari">
                    <h2 id="judul-cari" className="card-title">
                        <Ikon nama="search" />
                        Pencarian Tiket Speedboat
                    </h2>
                    <form onSubmit={cari} noValidate>
                        <div className="field">
                            <label htmlFor="cari_dari">Dari (Asal)</label>
                            <div className="input-wrap">
                                <Ikon nama="map-pin" />
                                <input id="cari_dari" className="input" value="Pelabuhan Tengkayu, Tarakan" readOnly />
                            </div>
                        </div>
                        <div className="field">
                            <label htmlFor="cari_ke">Ke (Tujuan)</label>
                            <div className="input-wrap input-wrap-brand">
                                <Ikon nama="ship" />
                                <select
                                    id="cari_ke"
                                    className="input"
                                    value={ke}
                                    onChange={(e) => setKe(e.target.value)}
                                    aria-invalid={!!error.tujuan}
                                    aria-describedby="error-tujuan"
                                >
                                    <option value="">{tujuan ? '-- Pilih Pelabuhan Tujuan --' : gagal ? 'Gagal memuat tujuan' : 'Memuat tujuan...'}</option>
                                    {tujuan?.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <small id="error-tujuan" className="field-error" aria-live="polite">
                                {error.tujuan ?? (gagal ? `Gagal memuat tujuan. ${gagal}` : '')}
                            </small>
                        </div>
                        <div className="field-row">
                            <div className="field">
                                <label htmlFor="cari_tanggal">Tanggal Berangkat</label>
                                <input
                                    type="date"
                                    id="cari_tanggal"
                                    className="input"
                                    min={hari}
                                    max={maks}
                                    value={tanggal}
                                    onChange={(e) => setTanggal(e.target.value)}
                                    aria-invalid={!!error.tanggal}
                                    aria-describedby="error-tanggal hint-tanggal"
                                />
                                <small id="error-tanggal" className="field-error" aria-live="polite">
                                    {error.tanggal}
                                </small>
                                <small id="hint-tanggal" className="field-hint">
                                    Online: hari ini s.d. {info.batas_hari_online} hari ke depan.
                                </small>
                            </div>
                            <div className="field">
                                <label htmlFor="cari_penumpang">Jumlah Penumpang</label>
                                <div className="input-wrap input-wrap-brand">
                                    <Ikon nama="users" />
                                    <select id="cari_penumpang" className="input" value={jumlah} onChange={(e) => setJumlah(Number(e.target.value))} aria-describedby="hint-penumpang">
                                        {Array.from({ length: info.maks_penumpang }, (_, i) => i + 1).map((n) => (
                                            <option key={n} value={n}>
                                                {n} Dewasa
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <small id="hint-penumpang" className="field-hint">
                                    Usia 2 tahun ke atas. Bayi dicatat saat isi data.
                                </small>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary btn-block btn-lg btn-upper">
                            <Ikon nama="search" />
                            Cari Tiket
                        </button>
                    </form>
                </section>

                <div className="stack">
                    <aside className="card card-highlight" aria-labelledby="judul-layanan">
                        <h2 id="judul-layanan" className="card-title">
                            <Ikon nama="zap" />
                            Layanan Cepat
                        </h2>
                        <div className="quick-links">
                            <Link to="/pesanan" className="btn btn-success btn-block">
                                <Ikon nama="ticket" />
                                Cek Pesanan / Upload Bukti
                            </Link>
                            <Link to="/info-jadwal" className="btn btn-outline btn-block">
                                <Ikon nama="calendar" />
                                Info Jadwal &amp; Tarif Reguler
                            </Link>
                        </div>
                    </aside>
                    <section className="card" aria-labelledby="judul-tarif">
                        <h2 id="judul-tarif" className="card-title">
                            <Ikon nama="wallet" />
                            Tarif Reguler Populer
                        </h2>
                        <ul className="tarif-list" aria-live="polite">
                            {!tujuan && <li className="muted">{gagal ? 'Tarif belum dapat dimuat.' : 'Memuat tarif...'}</li>}
                            {populer.map((t) => (
                                <li key={t.id}>
                                    <Ikon nama="map-pin" />
                                    <span>{t.label}</span>
                                    <strong>{rupiah(t.tarif)}</strong>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>

            <section aria-labelledby="judul-kenapa">
                <h2 id="judul-kenapa" className="section-title">
                    Kenapa Memilih Kami?
                </h2>
                <div className="features">
                    <article className="card feature">
                        <div className="feature-icon ok">
                            <Ikon nama="circle-check" />
                        </div>
                        <div>
                            <h3>Pemesanan Mudah</h3>
                            <p>Tanpa antre di pelabuhan.</p>
                        </div>
                    </article>
                    <article className="card feature">
                        <div className="feature-icon">
                            <Ikon nama="wallet" />
                        </div>
                        <div>
                            <h3>Harga Resmi</h3>
                            <p>Sesuai tarif reguler dishub.</p>
                        </div>
                    </article>
                    <article className="card feature">
                        <div className="feature-icon">
                            <Ikon nama="shield" />
                        </div>
                        <div>
                            <h3>Aman &amp; Nyaman</h3>
                            <p>Terintegrasi asuransi Jasa Raharja.</p>
                        </div>
                    </article>
                </div>
            </section>
        </main>
    );
}
