import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { KotakRekening } from '../components/AlatBayar';
import { Ikon } from '../components/Ikon';
import { RecaptchaBox } from '../components/RecaptchaBox';
import { KotakKode, RincianPesanan } from '../components/RincianPesanan';
import { Alert, Gagal, Memuat, Proses, useHitungMundur, useJudul } from '../components/Ui';
import { UnggahBukti } from '../components/UnggahBukti';
import { useInfo } from '../konteks/Info';
import { useToast } from '../konteks/Toast';
import { api, ApiError, pesanError } from '../lib/api';
import { mmss, rupiah, waktuLengkap } from '../lib/format';
import { salinKeClipboard, unduhGambarQris } from '../lib/pembayaran';
import type { Pesanan } from '../lib/tipe';

/** 06 Pembayaran: hitung mundur 15 menit, pilih metode (Transfer / QRIS simulasi), unggah bukti. */
export default function Pembayaran() {
    useJudul('Pembayaran');
    const { kode = '' } = useParams();
    const info = useInfo();
    const toast = useToast();
    const navigate = useNavigate();
    const [p, setP] = useState<Pesanan | null>(null);
    const [gagal, setGagal] = useState('');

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

    const [metode, setMetode] = useState<'transfer' | 'qris'>('transfer');
    const [file, setFile] = useState<File | null>(null);
    const [errFile, setErrFile] = useState('');
    const [errUmum, setErrUmum] = useState('');
    const [proses, setProses] = useState(false);
    const [unduhQr, setUnduhQr] = useState(false);
    const [salinNominalQr, setSalinNominalQr] = useState(false);
    const [bukaCaptcha, setBukaCaptcha] = useState(false);
    const [errCaptcha, setErrCaptcha] = useState('');
    const [captchaReset, setCaptchaReset] = useState(0);

    useEffect(() => {
        if (p?.pembayaran?.metode === 'qris') setMetode('qris');
    }, [p?.pembayaran?.metode]);

    const handleUnduhQris = async () => {
        if (!p || unduhQr) return;
        setUnduhQr(true);
        try {
            await unduhGambarQris(p.kode_booking, p.total_harga);
            toast('Gambar QR QRIS berhasil diunduh.');
        } finally {
            setUnduhQr(false);
        }
    };

    const handleSalinNominalQris = async () => {
        if (!p) return;
        const ok = await salinKeClipboard(String(p.total_harga));
        if (!ok) {
            toast('Gagal menyalin otomatis. Silakan salin secara manual.', 'danger');
            return;
        }
        setSalinNominalQr(true);
        toast(`Nominal pembayaran disalin (${p.total_harga}).`);
        window.setTimeout(() => setSalinNominalQr(false), 2000);
    };

    const prosesKirim = async (tokenCaptcha = '') => {
        if (!file) return;
        const data = new FormData();
        data.append('metode', metode);
        data.append('bukti', file);
        if (tokenCaptcha) data.append('recaptcha_token', tokenCaptcha);
        setProses(true);
        setErrUmum('');
        setErrCaptcha('');
        try {
            await api(`/pesanan/${encodeURIComponent(kode)}/bukti`, { form: data });
            setBukaCaptcha(false);
            toast('Bukti pembayaran terkirim. Menunggu verifikasi admin.');
            navigate(`/pesanan/${kode}`, { replace: true });
        } catch (err) {
            setProses(false);
            if (err instanceof ApiError && err.errors.recaptcha_token) {
                setErrCaptcha(err.errors.recaptcha_token);
                setCaptchaReset((n) => n + 1);
            } else {
                setBukaCaptcha(false);
                if (err instanceof ApiError && err.errors.bukti) setErrFile(err.errors.bukti);
                else setErrUmum(pesanError(err));
                if (err instanceof ApiError && err.status === 409) void muat();
            }
        }
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        setErrUmum('');
        setErrCaptcha('');
        if (!file) {
            setErrFile(errFile || 'Unggah foto atau PDF bukti transfer terlebih dahulu.');
            document.getElementById('bukti')?.focus();
            return;
        }
        if (info.recaptcha_site_key) {
            setBukaCaptcha(true);
            return;
        }
        void prosesKirim();
    };

    if (gagal) {
        return (
            <main id="konten" className="page">
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                    <div className="center-link">
                        <Link to="/pesanan" className="btn-link">
                            Ke Pesanan Saya
                        </Link>
                    </div>
                </section>
            </main>
        );
    }
    if (!p) {
        return (
            <main id="konten" className="page">
                <Memuat teks="Memuat data pesanan..." />
            </main>
        );
    }

    const bisaBayar = p.bisa_upload && (sisa === null || sisa > 0);
    const mendesak = sisa !== null && sisa <= 120;

    return (
        <main id="konten" className="page">
            <Link to={`/pesanan/${p.kode_booking}`} className="back-link">
                <Ikon nama="arrow-left" />
                Lihat Status Pesanan
            </Link>
            <div className="split">
                <section className="card" aria-labelledby="judul-bayar">
                    <h1 id="judul-bayar" className="card-title">
                        <Ikon nama="credit-card" />
                        Pembayaran Tiket
                    </h1>
                    <KotakKode p={p} />

                    {!bisaBayar ? (
                        <>
                            {p.status === 'menunggu_verifikasi' && <Alert jenis="info">Bukti pembayaran sudah diterima dan sedang diverifikasi admin.</Alert>}
                            {p.status === 'lunas' && <Alert jenis="success">Pesanan ini sudah lunas. E-tiket Anda sudah bisa dibuka.</Alert>}
                            {(p.status === 'kedaluwarsa' || ((p.status === 'menunggu_pembayaran' || p.status === 'ditolak') && !bisaBayar)) && (
                                <Alert jenis="danger">Batas waktu pembayaran sudah lewat dan kursi sudah dilepas. Silakan buat pesanan baru.</Alert>
                            )}
                            {p.status === 'dibatalkan' && <Alert jenis="danger">Pesanan ini sudah dibatalkan.</Alert>}
                            <Link className="btn btn-primary btn-block btn-lg mt-1" to={p.status === 'lunas' ? `/pesanan/${p.kode_booking}/tiket` : `/pesanan/${p.kode_booking}`}>
                                <Ikon nama="ticket" />
                                {p.status === 'lunas' ? 'Lihat E-Tiket' : 'Lihat Status Pesanan'}
                            </Link>
                        </>
                    ) : (
                        <>
                            <div className="alert alert-danger deadline" role="timer" aria-live="off">
                                <Ikon nama="clock" />
                                <div>
                                    Selesaikan pembayaran dalam{' '}
                                    <span className="countdown" aria-label={`sisa ${Math.ceil((sisa ?? 0) / 60)} menit`}>
                                        {mmss(sisa ?? 0)}
                                    </span>{' '}
                                    <small>(batas {waktuLengkap(p.batas_bayar)})</small>
                                </div>
                            </div>
                            {mendesak && (
                                <p className="sr-only" aria-live="assertive">
                                    Sisa waktu pembayaran kurang dari 2 menit.
                                </p>
                            )}
                            {p.status === 'ditolak' && p.pembayaran?.alasan_tolak && (
                                <Alert jenis="warning" className="mb-1">
                                    <strong>Bukti sebelumnya ditolak: </strong>
                                    {p.pembayaran.alasan_tolak}. Silakan unggah ulang bukti yang benar.
                                </Alert>
                            )}
                            {errUmum && (
                                <Alert jenis="danger" className="mb-1">
                                    {errUmum}
                                </Alert>
                            )}

                            <form onSubmit={kirim} noValidate>
                                <fieldset className="methods">
                                    <legend>Metode Pembayaran</legend>
                                    <label className="method">
                                        <input type="radio" name="metode" value="transfer" checked={metode === 'transfer'} onChange={() => setMetode('transfer')} />
                                        <Ikon nama="credit-card" />
                                        <span>
                                            <strong>Transfer Bank / Virtual Account</strong>
                                            <small>
                                                {info.rekening.bank} · No. Rek {info.rekening.nomor} · a.n. {info.rekening.atas_nama}
                                            </small>
                                        </span>
                                    </label>
                                    {metode === 'transfer' && <KotakRekening rekening={info.rekening} total={p.total_harga} />}
                                    <label className="method">
                                        <input type="radio" name="metode" value="qris" checked={metode === 'qris'} onChange={() => setMetode('qris')} />
                                        <Ikon nama="qr-code" />
                                        <span>
                                            <strong>QRIS</strong>
                                            <small>Scan atau unduh kode QR untuk aplikasi bank / e-wallet</small>
                                        </span>
                                    </label>
                                    {metode === 'qris' && (
                                        <div className="qris-box">
                                            <img src="/qris-simulasi.svg" alt="Contoh kode QRIS (simulasi)" width={152} height={180} />
                                            <div className="qris-body">
                                                <p>
                                                    Scan kode QR di samping atau unduh gambar QR untuk dibuka dari galeri m-banking / e-wallet, lalu bayar tepat{' '}
                                                    <strong>{rupiah(p.total_harga)}</strong>. Ini QRIS simulasi untuk keperluan proyek. Setelah membayar, unggah screenshot
                                                    bukti pembayaran.
                                                </p>
                                                <div className="qris-actions">
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary btn-sm"
                                                        disabled={unduhQr}
                                                        onClick={() => void handleUnduhQris()}
                                                    >
                                                        <Ikon nama="download" />
                                                        {unduhQr ? 'Menyiapkan...' : 'Unduh QR QRIS'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`btn btn-sm ${salinNominalQr ? 'btn-success' : 'btn-outline'}`}
                                                        onClick={() => void handleSalinNominalQris()}
                                                    >
                                                        <Ikon nama={salinNominalQr ? 'check' : 'copy'} />
                                                        {salinNominalQr ? 'Nominal Tersalin' : 'Salin Nominal'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </fieldset>
                                <div className="field" style={{ marginBottom: 0 }}>
                                    <span className="field-label">Upload Bukti Transfer</span>
                                    <UnggahBukti file={file} onPilih={setFile} error={errFile} setError={setErrFile} />
                                </div>
                                <button type="submit" className="btn btn-primary btn-block btn-lg btn-upper" style={{ marginTop: '1.25rem' }} disabled={proses}>
                                    <Proses sedang={proses} teks="Mengirim bukti...">
                                        <Ikon nama="upload" />
                                        Kirim Bukti Pembayaran
                                    </Proses>
                                </button>
                                <div className="center-link">
                                    <Link className="btn-link" to="/panduan-pembayaran" target="_blank">
                                        <Ikon nama="info" />
                                        Lihat Panduan Pembayaran
                                    </Link>
                                </div>
                            </form>
                            {bukaCaptcha && info.recaptcha_site_key && (
                                <div
                                    className="modal-overlay"
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="judul-captcha"
                                    onClick={(e) => {
                                        if (e.target === e.currentTarget && !proses) setBukaCaptcha(false);
                                    }}
                                >
                                    <div className="modal-card">
                                        <div className="modal-head">
                                            <Ikon nama="shield" />
                                            <h2 id="judul-captcha">Verifikasi Keamanan</h2>
                                            <button
                                                type="button"
                                                className="modal-close"
                                                aria-label="Tutup"
                                                disabled={proses}
                                                onClick={() => setBukaCaptcha(false)}
                                            >
                                                <Ikon nama="x" />
                                            </button>
                                        </div>
                                        <p className="muted mb-1">Centang kotak di bawah untuk melanjutkan pengiriman bukti pembayaran Anda.</p>
                                        <RecaptchaBox
                                            siteKey={info.recaptcha_site_key}
                                            error={errCaptcha}
                                            resetKey={captchaReset}
                                            onToken={(token) => {
                                                if (token) void prosesKirim(token);
                                            }}
                                        />
                                        {proses && (
                                            <p className="center-link muted">
                                                <Proses sedang teks="Mengirim bukti pembayaran...">
                                                    Mengirim...
                                                </Proses>
                                            </p>
                                        )}
                                        <div className="modal-foot">
                                            <button type="button" className="btn btn-outline btn-block" disabled={proses} onClick={() => setBukaCaptcha(false)}>
                                                Batal
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
                <aside className="card" aria-labelledby="judul-rincian">
                    <h2 id="judul-rincian" className="card-title">
                        <Ikon nama="ticket" />
                        Rincian Pesanan
                    </h2>
                    <RincianPesanan p={p} />
                </aside>
            </div>
        </main>
    );
}
