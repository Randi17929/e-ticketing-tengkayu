import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Baris, Gagal, Memuat, Proses, useJudul } from '../components/Ui';
import { useInfo } from '../konteks/Info';
import { useSesi } from '../konteks/Sesi';
import { api, ApiError, pesanError } from '../lib/api';
import { hariIni, jam, penumpangTeks, rupiah, tanggalPanjang } from '../lib/format';
import type { JadwalItem, Pesanan } from '../lib/tipe';

const POLA_NAMA = /^[\p{L} .,'-]+$/u;

/** 05 Data Pemesanan: email diambil dari akun Google, nama penumpang diisi, lalu lanjut ke pembayaran. */
export default function DataPemesanan() {
    useJudul('Data Pemesanan');
    const info = useInfo();
    const { pengguna } = useSesi();
    const navigate = useNavigate();
    const [param] = useSearchParams();
    const jadwalId = param.get('jadwal') ?? '';
    const tanggal = param.get('tanggal') ?? hariIni();
    const awal = Math.min(info.maks_penumpang, Math.max(1, Number(param.get('penumpang')) || 1));

    const [jadwal, setJadwal] = useState<JadwalItem | null>(null);
    const [gagal, setGagal] = useState('');
    const [jumlah, setJumlah] = useState(awal);
    const [nama, setNama] = useState<string[]>(() => [pengguna?.nama ?? '', ...Array(awal - 1).fill('')]);
    const [bayi, setBayi] = useState(0);
    const [noHp, setNoHp] = useState(pengguna?.no_hp ?? '');
    const [catatan, setCatatan] = useState('');
    const [setuju, setSetuju] = useState(false);
    const [error, setError] = useState<Record<string, string>>({});
    const [pesanUmum, setPesanUmum] = useState<{ teks: string; kode?: string } | null>(null);
    const [proses, setProses] = useState(false);

    const muat = useCallback(async () => {
        setGagal('');
        setJadwal(null);
        try {
            setJadwal(await api<JadwalItem>(`/jadwal/${encodeURIComponent(jadwalId)}?tanggal=${encodeURIComponent(tanggal)}`));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [jadwalId, tanggal]);

    useEffect(() => {
        if (jadwalId) void muat();
        else setGagal('Jadwal belum dipilih. Silakan cari dan pilih jadwal kapal terlebih dahulu.');
    }, [jadwalId, muat]);

    const hapusErr = (k: string) =>
        setError((e) => {
            if (!(k in e)) return e;
            const baru = { ...e };
            delete baru[k];
            return baru;
        });

    const ubahJumlah = (n: number) => {
        const v = Math.min(info.maks_penumpang, Math.max(1, n || 1));
        setJumlah(v);
        setNama((lama) => Array.from({ length: v }, (_, i) => lama[i] ?? ''));
        setBayi((b) => Math.min(b, v));
    };

    const validasi = (): Record<string, string> => {
        const e: Record<string, string> = {};
        nama.forEach((n, i) => {
            const t = n.trim();
            const label = i === 0 ? 'Nama penumpang utama' : `Nama penumpang ${i + 1}`;
            if (t.length < 3) e[`penumpang.${i}`] = `${label} minimal 3 huruf.`;
            else if (!POLA_NAMA.test(t)) e[`penumpang.${i}`] = `${label} hanya boleh berisi huruf, spasi, titik, koma, atau tanda petik.`;
        });
        if (jadwal && jumlah > jadwal.sisa_kursi) e.jumlah = `Sisa kursi hanya ${jadwal.sisa_kursi}.`;
        if (noHp.trim() && !/^(\+62|62|0)8[0-9\- ]{8,15}$/.test(noHp.trim())) e.no_hp = 'Format nomor HP tidak valid. Contoh: 0812-3456-7890.';
        if (catatan.length > 200) e.catatan = 'Catatan maksimal 200 karakter.';
        if (!setuju) e.setuju = 'Anda wajib menyetujui syarat & ketentuan.';
        return e;
    };

    const fokusError = (e: Record<string, string>) => {
        const k = Object.keys(e)[0];
        if (k) document.getElementById(`f-${k.replace('.', '-')}`)?.focus();
    };

    const kirim = async (ev: FormEvent) => {
        ev.preventDefault();
        setPesanUmum(null);
        const e = validasi();
        setError(e);
        if (Object.keys(e).length) return fokusError(e);
        setProses(true);
        try {
            const p = await api<Pesanan>('/pesanan', {
                json: {
                    jadwal_id: Number(jadwalId),
                    tanggal,
                    penumpang: nama.map((n) => n.trim()),
                    jumlah_bayi: bayi,
                    no_hp: noHp.trim() || null,
                    catatan: catatan.trim() || null,
                    setuju,
                },
            });
            navigate(`/pesanan/${p.kode_booking}/bayar`, { replace: true });
        } catch (err) {
            setProses(false);
            if (err instanceof ApiError && Object.keys(err.errors).length) {
                const map: Record<string, string> = {};
                for (const [k, v] of Object.entries(err.errors)) map[k === 'jumlah_bayi' ? 'bayi' : k] = v;
                setError(map);
                if (map.tanggal || map.jadwal_id) setPesanUmum({ teks: map.tanggal ?? map.jadwal_id });
                fokusError(map);
            } else {
                const kode = pesanError(err).match(/TKY-\d{6}-\d{4}/)?.[0];
                setPesanUmum({ teks: pesanError(err), kode });
                if (err instanceof ApiError && err.status === 409) void muat();
            }
        }
    };

    if (gagal) {
        return (
            <main id="konten" className="page">
                <Link to="/" className="back-link">
                    <Ikon nama="arrow-left" />
                    Kembali ke Beranda
                </Link>
                <section className="card">
                    <Gagal pesan={gagal} onUlang={jadwalId ? () => void muat() : undefined} />
                </section>
            </main>
        );
    }

    const tutup = jadwal && jadwal.status !== 'tersedia';
    const total = (jadwal?.harga ?? 0) * jumlah;
    const kembali = `/jadwal?${new URLSearchParams({ tujuan: String(jadwal?.tujuan_id ?? ''), tanggal, penumpang: String(jumlah) })}`;
    const errId = (k: string) => `err-${k.replace('.', '-')}`;

    return (
        <main id="konten" className="page">
            <Link to={kembali} className="back-link">
                <Ikon nama="arrow-left" />
                Kembali ke Jadwal
            </Link>
            <div className="split">
                <section className="card" aria-labelledby="judul-form">
                    <h1 id="judul-form" className="card-title">
                        <Ikon nama="users" />
                        Lengkapi Data Pemesanan
                    </h1>

                    {pesanUmum && (
                        <Alert jenis="danger" className="mb-1">
                            {pesanUmum.teks}
                            {pesanUmum.kode && (
                                <>
                                    {' '}
                                    <Link to={`/pesanan/${pesanUmum.kode}`}>Buka pesanan {pesanUmum.kode}</Link>
                                </>
                            )}
                        </Alert>
                    )}
                    {Object.keys(error).length > 1 && (
                        <Alert jenis="danger" className="mb-1">
                            Terdapat {Object.keys(error).length} kolom yang harus diperbaiki.
                        </Alert>
                    )}

                    {!jadwal ? (
                        <Memuat teks="Memuat jadwal yang dipilih..." />
                    ) : (
                        <form onSubmit={kirim} noValidate>
                            <fieldset style={{ border: 0 }} disabled={!!tutup || proses}>
                                <div className="field">
                                    <span className="field-label">Email Pemesan</span>
                                    <div className="readonly-box">
                                        <Ikon nama="mail" />
                                        <span>{pengguna?.email}</span>
                                    </div>
                                    <small className="field-hint">Diambil dari akun Google Anda. Kode booking dan e-tiket dikirim ke email ini.</small>
                                </div>

                                {nama.map((n, i) => (
                                    <div className="field" key={i}>
                                        <label htmlFor={`f-penumpang-${i}`}>{i === 0 ? 'Nama Lengkap Penumpang Utama' : `Nama Penumpang ${i + 1}`}</label>
                                        <input
                                            id={`f-penumpang-${i}`}
                                            className="input"
                                            placeholder="Sesuai KTP / identitas"
                                            autoComplete={i === 0 ? 'name' : 'off'}
                                            maxLength={100}
                                            value={n}
                                            onChange={(e) => {
                                                setNama((l) => l.map((x, j) => (j === i ? e.target.value : x)));
                                                hapusErr(`penumpang.${i}`);
                                            }}
                                            aria-invalid={!!error[`penumpang.${i}`]}
                                            aria-describedby={errId(`penumpang.${i}`)}
                                        />
                                        <small id={errId(`penumpang.${i}`)} className="field-error" aria-live="polite">
                                            {error[`penumpang.${i}`]}
                                        </small>
                                    </div>
                                ))}

                                <div className="field">
                                    <label htmlFor="f-ke">Tujuan Pelabuhan yang Dipilih</label>
                                    <input id="f-ke" className="input input-locked" value={`${jadwal.tujuan_label} · ${jadwal.nama}`} readOnly aria-describedby="hint-jadwal" />
                                    <small id="hint-jadwal" className="field-hint">
                                        Tujuan dan tanggal mengikuti jadwal kapal yang dipilih. Untuk mengubahnya, klik Kembali ke Jadwal.
                                    </small>
                                </div>
                                <div className="field-row">
                                    <div className="field">
                                        <label htmlFor="f-tanggal">Tanggal Berangkat</label>
                                        <input id="f-tanggal" className="input input-locked" value={tanggalPanjang(tanggal)} readOnly aria-describedby={errId('tanggal')} />
                                        <small id={errId('tanggal')} className="field-error">
                                            {error.tanggal}
                                        </small>
                                    </div>
                                    <div className="field">
                                        <label htmlFor="f-jumlah">Jumlah Penumpang</label>
                                        <input
                                            id="f-jumlah"
                                            type="number"
                                            className="input"
                                            min={1}
                                            max={Math.min(info.maks_penumpang, jadwal.sisa_kursi || 1)}
                                            inputMode="numeric"
                                            value={jumlah}
                                            onChange={(e) => {
                                                ubahJumlah(Number(e.target.value));
                                                hapusErr('jumlah');
                                            }}
                                            aria-invalid={!!error.jumlah}
                                            aria-describedby={`${errId('jumlah')} hint-jumlah`}
                                        />
                                        <small id={errId('jumlah')} className="field-error" aria-live="polite">
                                            {error.jumlah ?? error.penumpang}
                                        </small>
                                        <small id="hint-jumlah" className="field-hint">
                                            Usia 2 tahun ke atas (tarif dewasa).
                                        </small>
                                    </div>
                                </div>

                                <div className="field">
                                    <label htmlFor="f-bayi">Bayi di bawah 2 tahun (opsional)</label>
                                    <div className="bayi-row">
                                        <input
                                            id="f-bayi"
                                            type="number"
                                            className="input"
                                            min={0}
                                            max={jumlah}
                                            inputMode="numeric"
                                            value={bayi}
                                            onChange={(e) => {
                                                setBayi(Math.min(jumlah, Math.max(0, Number(e.target.value) || 0)));
                                                hapusErr('bayi');
                                            }}
                                            aria-invalid={!!error.bayi}
                                            aria-describedby={`${errId('bayi')} hint-bayi`}
                                        />
                                        <small id="hint-bayi" className="field-hint" style={{ margin: 0 }}>
                                            Dipangku pendamping, tanpa kursi &amp; gratis. Maks. 1 bayi per penumpang dewasa.
                                        </small>
                                    </div>
                                    <small id={errId('bayi')} className="field-error" aria-live="polite">
                                        {error.bayi}
                                    </small>
                                </div>

                                <div className="field">
                                    <label htmlFor="f-no_hp">No. HP / WhatsApp (opsional)</label>
                                    <input
                                        id="f-no_hp"
                                        type="tel"
                                        className="input"
                                        placeholder="Contoh: 0812-3456-7890"
                                        autoComplete="tel"
                                        value={noHp}
                                        onChange={(e) => {
                                            setNoHp(e.target.value);
                                            hapusErr('no_hp');
                                        }}
                                        aria-invalid={!!error.no_hp}
                                        aria-describedby={`${errId('no_hp')} hint-hp`}
                                    />
                                    <small id={errId('no_hp')} className="field-error" aria-live="polite">
                                        {error.no_hp}
                                    </small>
                                    <small id="hint-hp" className="field-hint">
                                        Dipakai petugas bila ada perubahan jadwal mendadak.
                                    </small>
                                </div>

                                <div className="field">
                                    <label htmlFor="f-catatan">Catatan Perjalanan (Opsional)</label>
                                    <textarea
                                        id="f-catatan"
                                        className="input"
                                        rows={2}
                                        maxLength={200}
                                        placeholder="Contoh: Bawa barang pecah belah..."
                                        value={catatan}
                                        onChange={(e) => {
                                            setCatatan(e.target.value);
                                            hapusErr('catatan');
                                        }}
                                        aria-describedby={errId('catatan')}
                                    />
                                    <small id={errId('catatan')} className="field-error" aria-live="polite">
                                        {error.catatan}
                                    </small>
                                </div>

                                <Alert jenis="warning" ikon="clock" className="mb-1">
                                    <strong>Waktu bayar {info.batas_bayar_online_menit} menit.</strong> Setelah lanjut, segera bayar dan unggah bukti. Lewat dari itu pesanan
                                    otomatis batal dan kursi dilepas untuk penumpang lain.
                                </Alert>

                                <div className="field">
                                    <label className="checkbox" htmlFor="f-setuju">
                                        <input
                                            type="checkbox"
                                            id="f-setuju"
                                            checked={setuju}
                                            onChange={(e) => {
                                                setSetuju(e.target.checked);
                                                hapusErr('setuju');
                                            }}
                                            aria-invalid={!!error.setuju}
                                            aria-describedby={errId('setuju')}
                                        />
                                        <span>
                                            Saya menyetujui{' '}
                                            <Link to="/syarat-ketentuan" target="_blank" rel="noopener">
                                                syarat &amp; ketentuan
                                            </Link>{' '}
                                            pemesanan tiket, serta bersedia mengunggah bukti transfer nantinya.
                                        </span>
                                    </label>
                                    <small id={errId('setuju')} className="field-error" aria-live="polite">
                                        {error.setuju}
                                    </small>
                                </div>

                                <button type="submit" className="btn btn-primary btn-block btn-lg btn-upper">
                                    <Proses sedang={proses} teks="Mengunci kursi...">
                                        {tutup ? 'Jadwal Tidak Tersedia' : 'Lanjut ke Pembayaran'}
                                    </Proses>
                                </button>
                            </fieldset>
                        </form>
                    )}
                </section>

                <div className="stack">
                    <aside className="card" aria-labelledby="judul-ringkasan">
                        <h2 id="judul-ringkasan" className="card-title">
                            <Ikon nama="ticket" />
                            Ringkasan Perjalanan
                        </h2>
                        {jadwal ? (
                            <div aria-live="polite">
                                <div className="summary-ship">
                                    <Ikon nama="ship" />
                                    {jadwal.nama}
                                </div>
                                <dl className="kv">
                                    <Baris label="Rute">Tarakan → {jadwal.tujuan_label}</Baris>
                                    <Baris label="Tanggal">{tanggalPanjang(tanggal)}</Baris>
                                    <Baris label="Berangkat">{jam(jadwal.berangkat_efektif)} WITA</Baris>
                                    <Baris label="Dermaga">{jadwal.dermaga}</Baris>
                                    <Baris label="Penumpang">{penumpangTeks(jumlah, bayi)}</Baris>
                                    <Baris label="Tarif">
                                        {rupiah(jadwal.harga)} × {jumlah}
                                    </Baris>
                                    <Baris label="Sisa Kursi">{jadwal.sisa_kursi} kursi</Baris>
                                </dl>
                                <div className="summary-total">
                                    <span>Total</span>
                                    <strong>{rupiah(total)}</strong>
                                </div>
                                {tutup && (
                                    <Alert jenis="danger" className="mt-1">
                                        {jadwal.status === 'dibatalkan'
                                            ? `Keberangkatan ini dibatalkan${jadwal.keberangkatan?.alasan ? `: ${jadwal.keberangkatan.alasan}` : '.'}`
                                            : jadwal.status === 'penuh'
                                              ? 'Kursi untuk jadwal ini sudah penuh.'
                                              : `Pemesanan ditutup ${info.tutup_sebelum_berangkat_menit} menit sebelum berangkat.`}
                                    </Alert>
                                )}
                            </div>
                        ) : (
                            <Memuat teks="Memuat ringkasan..." />
                        )}
                    </aside>
                    <Alert jenis="warning">Penumpang wajib membawa KTP / identitas asli saat boarding.</Alert>
                </div>
            </div>
        </main>
    );
}
