import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Kosong, Memuat, Proses, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, ApiError, pesanError } from '../lib/api';
import { hariIni, jam, penumpangTeks, rupiah, tambahHari } from '../lib/format';
import type { JadwalStaf, Opsi, Pesanan } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

const POLA_NAMA = /^[\p{L} .,'-]+$/u;

/** Booking manual oleh Agen Mitra (kapal sendiri, H-0 s.d. H+30) atau admin. */
export default function BookingManual() {
    useJudul('Booking Manual');
    const { pengguna } = useSesi();
    const agen = pengguna!.peran === 'agen';
    const navigate = useNavigate();
    const hari = hariIni();
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const [tanggal, setTanggal] = useState(hari);
    const [tujuan, setTujuan] = useState('');
    const [jadwal, setJadwal] = useState<JadwalStaf[] | null>(null);
    const [errJadwal, setErrJadwal] = useState('');
    const [pilih, setPilih] = useState<JadwalStaf | null>(null);

    const [nama, setNama] = useState<string[]>(['']);
    const [bayi, setBayi] = useState(0);
    const [email, setEmail] = useState('');
    const [noHp, setNoHp] = useState('');
    const [catatan, setCatatan] = useState('');
    const [error, setError] = useState<Record<string, string>>({});
    const [umum, setUmum] = useState('');
    const [proses, setProses] = useState(false);

    useEffect(() => {
        api<Opsi>('/staf/opsi')
            .then(setOpsi)
            .catch((e) => setErrJadwal(pesanError(e)));
    }, []);
    const maksTanggal = tambahHari(hari, opsi?.batas_hari_agen ?? 30);

    useEffect(() => {
        setPilih(null);
        setJadwal(null);
        setErrJadwal('');
        if (tanggal < hari || tanggal > maksTanggal) return setErrJadwal(`Tanggal harus antara hari ini dan ${opsi?.batas_hari_agen ?? 30} hari ke depan.`);
        const q = new URLSearchParams({ tanggal });
        if (tujuan) q.set('pelabuhan_id', tujuan);
        api<{ jadwal: JadwalStaf[] }>(`/staf/keberangkatan?${q}`)
            .then((d) => setJadwal(d.jadwal))
            .catch((e) => setErrJadwal(pesanError(e)));
    }, [tanggal, tujuan, hari, maksTanggal, opsi?.batas_hari_agen]);

    const ubahJumlah = (n: number) => {
        const v = Math.min(10, Math.max(1, n || 1));
        setNama((l) => Array.from({ length: v }, (_, i) => l[i] ?? ''));
        setBayi((b) => Math.min(b, v));
    };

    const kirim = async (e: FormEvent) => {
        e.preventDefault();
        setUmum('');
        if (!pilih) return setUmum('Pilih jadwal kapal terlebih dahulu.');
        const err: Record<string, string> = {};
        nama.forEach((n, i) => {
            if (n.trim().length < 3) err[`penumpang.${i}`] = 'Minimal 3 huruf.';
            else if (!POLA_NAMA.test(n.trim())) err[`penumpang.${i}`] = 'Hanya huruf, spasi, titik, koma, atau tanda petik.';
        });
        if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) err.email = 'Format email tidak valid.';
        if (noHp.trim() && !/^(\+62|62|0)8[0-9\- ]{8,15}$/.test(noHp.trim())) err.no_hp = 'Format nomor HP tidak valid.';
        setError(err);
        if (Object.keys(err).length) return;
        setProses(true);
        try {
            const p = await api<Pesanan>('/staf/pesanan', {
                json: {
                    jadwal_id: pilih.id,
                    tanggal,
                    penumpang: nama.map((n) => n.trim()),
                    jumlah_bayi: bayi,
                    email: email.trim() || null,
                    no_hp: noHp.trim() || null,
                    catatan: catatan.trim() || null,
                },
            });
            navigate(`/portal/pesanan/${p.id}`);
        } catch (er) {
            setProses(false);
            if (er instanceof ApiError && Object.keys(er.errors).length) {
                setError(er.errors);
                setUmum(er.errors.tanggal ?? er.errors.jadwal_id ?? 'Periksa kembali isian.');
            } else setUmum(pesanError(er));
        }
    };

    const tersedia = (j: JadwalStaf) => j.status !== 'dibatalkan' && j.sisa_kursi >= nama.length;

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal
                judul="Booking Manual"
                sub={agen ? 'Untuk kapal yang Anda pegang, hari ini s.d. 30 hari ke depan. Kursi ditahan 1×24 jam sampai setoran dikonfirmasi admin.' : 'Booking atas nama penumpang yang datang langsung / lewat telepon.'}
            />
            <div className="split">
                <section className="card" aria-labelledby="judul-pilih">
                    <h2 id="judul-pilih" className="card-title">
                        <Ikon nama="ship" />
                        1. Pilih Jadwal
                    </h2>
                    <div className="field-row">
                        <div className="field">
                            <label htmlFor="b-tanggal">Tanggal berangkat</label>
                            <input id="b-tanggal" type="date" className="input" min={hari} max={maksTanggal} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
                        </div>
                        <div className="field">
                            <label htmlFor="b-tujuan">Tujuan</label>
                            <select id="b-tujuan" className="input" value={tujuan} onChange={(e) => setTujuan(e.target.value)}>
                                <option value="">Semua tujuan</option>
                                {opsi?.pelabuhan.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.label} · {rupiah(p.tarif)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {errJadwal ? (
                        <Alert jenis="danger">{errJadwal}</Alert>
                    ) : !jadwal ? (
                        <Memuat teks="Memuat jadwal..." />
                    ) : !jadwal.length ? (
                        <Kosong pesan={agen ? 'Tidak ada jadwal kapal Anda untuk pilihan ini.' : 'Tidak ada jadwal.'} />
                    ) : (
                        <div className="queue" role="radiogroup" aria-label="Jadwal">
                            {jadwal.map((j) => (
                                <button
                                    key={j.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={pilih?.id === j.id}
                                    aria-pressed={pilih?.id === j.id}
                                    disabled={!tersedia(j)}
                                    onClick={() => setPilih(j)}
                                >
                                    <strong>
                                        {jam(j.berangkat_efektif)} · {j.nama} → {j.tujuan_label}
                                    </strong>
                                    <small>
                                        {j.status === 'dibatalkan' ? 'Dibatalkan' : `Sisa ${j.sisa_kursi}/${j.kapasitas} kursi`} · {j.dermaga} · {rupiah(j.harga)}
                                        {j.keberangkatan?.status === 'ditunda' ? ` · ditunda dari ${jam(j.berangkat)}` : ''}
                                    </small>
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                <section className="card" aria-labelledby="judul-data">
                    <h2 id="judul-data" className="card-title">
                        <Ikon nama="users" />
                        2. Data Penumpang
                    </h2>
                    {umum && (
                        <Alert jenis="danger" className="mb-1">
                            {umum}
                        </Alert>
                    )}
                    <form onSubmit={kirim} noValidate>
                        <fieldset style={{ border: 0 }} disabled={proses}>
                            <div className="field-row">
                                <div className="field">
                                    <label htmlFor="b-jumlah">Jumlah penumpang (≥ 2 th)</label>
                                    <input id="b-jumlah" type="number" className="input" min={1} max={10} value={nama.length} onChange={(e) => ubahJumlah(Number(e.target.value))} />
                                </div>
                                <div className="field">
                                    <label htmlFor="b-bayi">Bayi &lt; 2 th</label>
                                    <input
                                        id="b-bayi"
                                        type="number"
                                        className="input"
                                        min={0}
                                        max={nama.length}
                                        value={bayi}
                                        onChange={(e) => setBayi(Math.min(nama.length, Math.max(0, Number(e.target.value) || 0)))}
                                    />
                                </div>
                            </div>
                            {nama.map((n, i) => (
                                <div className="field" key={i}>
                                    <label htmlFor={`b-nama-${i}`}>Nama penumpang {i + 1}</label>
                                    <input
                                        id={`b-nama-${i}`}
                                        className="input"
                                        maxLength={100}
                                        value={n}
                                        onChange={(e) => {
                                            setNama((l) => l.map((x, j) => (j === i ? e.target.value : x)));
                                            setError(({ [`penumpang.${i}`]: _, ...sisa }) => sisa);
                                        }}
                                        aria-invalid={!!error[`penumpang.${i}`]}
                                    />
                                    <small className="field-error">{error[`penumpang.${i}`]}</small>
                                </div>
                            ))}
                            <div className="field">
                                <label htmlFor="b-email">Email penumpang (opsional)</label>
                                <input id="b-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby="h-email" />
                                <small className="field-error">{error.email}</small>
                                <small id="h-email" className="field-hint">
                                    Jika kosong, e-tiket dicetak oleh agen setelah lunas.
                                </small>
                            </div>
                            <div className="field">
                                <label htmlFor="b-hp">No. HP (opsional)</label>
                                <input id="b-hp" type="tel" className="input" value={noHp} onChange={(e) => setNoHp(e.target.value)} />
                                <small className="field-error">{error.no_hp}</small>
                            </div>
                            <div className="field">
                                <label htmlFor="b-catatan">Catatan (opsional)</label>
                                <textarea id="b-catatan" className="input" rows={2} maxLength={200} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                            </div>
                            {pilih && (
                                <div className="summary-total mb-1">
                                    <span>
                                        {penumpangTeks(nama.length, bayi)} × {rupiah(pilih.harga)}
                                    </span>
                                    <strong>{rupiah(pilih.harga * nama.length)}</strong>
                                </div>
                            )}
                            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={!pilih}>
                                <Proses sedang={proses} teks="Mengunci kursi...">
                                    <Ikon nama="ticket" />
                                    Buat Booking
                                </Proses>
                            </button>
                        </fieldset>
                    </form>
                </section>
            </div>
        </main>
    );
}
