import { useCallback, useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import jsQR from 'jsqr';
import { Ikon } from '../components/Ikon';
import { Alert, Proses, useJudul } from '../components/Ui';
import { useToast } from '../konteks/Toast';
import { api, pesanError } from '../lib/api';
import { hariIni, jam, penumpangTeks, tanggalPendek } from '../lib/format';
import type { Pesanan } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

type Hasil = { pesanan: Pesanan; peringatan: string[]; semua_sudah_naik: boolean };
type Rentang = { min: number; max: number; step: number };

/** Ekstensi standar W3C Image Capture (belum semua masuk lib.dom.d.ts TypeScript). */
type KapabilitasKamera = MediaTrackCapabilities & {
    focusMode?: string[];
    focusDistance?: Rentang;
    zoom?: Rentang;
    torch?: boolean;
};
type PengaturanKamera = MediaTrackSettings & {
    focusMode?: string;
    focusDistance?: number;
    zoom?: number;
    torch?: boolean;
};
type BatasanLanjutan = MediaTrackConstraintSet & {
    focusMode?: string;
    focusDistance?: number;
    pointsOfInterest?: Array<{ x: number; y: number }>;
    zoom?: number;
    torch?: boolean;
};

type InfoFokus = {
    bisaAuto: boolean;
    bisaSingle: boolean;
    bisaManual: boolean;
    jarak: Rentang | null;
    zoomHw: Rentang | null;
    bisaSenter: boolean;
};

const INFO_AWAL: InfoFokus = {
    bisaAuto: false,
    bisaSingle: false,
    bisaManual: false,
    jarak: null,
    zoomHw: null,
    bisaSenter: false,
};

/** Scan QR e-tiket saat boarding (Petugas; admin sebagai cadangan). Scan kedua ditolak server. */
export default function Scan() {
    useJudul('Scan Boarding');
    const toast = useToast();
    const video = useRef<HTMLVideoElement>(null);
    const kanvas = useRef<HTMLCanvasElement | null>(null);
    const aliran = useRef<MediaStream | null>(null);
    const trek = useRef<MediaStreamTrack | null>(null);
    const loop = useRef<number>(0);
    const sibuk = useRef(false);
    const timerTitik = useRef<number | null>(null);
    const timerFokus = useRef<number | null>(null);

    const [kamera, setKamera] = useState<'mati' | 'menyala' | 'gagal'>('mati');
    const [errKamera, setErrKamera] = useState('');
    const [daftarKamera, setDaftarKamera] = useState<MediaDeviceInfo[]>([]);
    const [kameraId, setKameraId] = useState('');

    // Kontrol fokus, zoom, dan senter
    const [kap, setKap] = useState<InfoFokus>(INFO_AWAL);
    const [modeFokus, setModeFokus] = useState<'auto' | 'manual'>('auto');
    const [jarakFokus, setJarakFokus] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [senter, setSenter] = useState(false);
    const [titikFokus, setTitikFokus] = useState<{ x: number; y: number; id: number } | null>(null);
    const [statusFokus, setStatusFokus] = useState('');

    const zoomRef = useRef(1);
    const zoomHwRef = useRef(false);

    const [kode, setKode] = useState('');
    const [hasil, setHasil] = useState<Hasil | null>(null);
    const [gagal, setGagal] = useState('');
    const [memeriksa, setMemeriksa] = useState(false);
    const [pilih, setPilih] = useState<number[]>([]);
    const [mencatat, setMencatat] = useState(false);

    const periksa = useCallback(async (isi: { token?: string; kode?: string }) => {
        sibuk.current = true;
        setMemeriksa(true);
        setGagal('');
        setHasil(null);
        try {
            const h = await api<Hasil>('/staf/boarding/periksa', { json: isi });
            setHasil(h);
            setPilih(h.pesanan.penumpang.filter((x) => !x.naik_pada).map((x) => x.id));
            navigator.vibrate?.(80);
        } catch (e) {
            setGagal(pesanError(e));
            navigator.vibrate?.([60, 60, 60]);
        } finally {
            setMemeriksa(false);
        }
    }, []);

    const terapkan = useCallback(async (opsi: BatasanLanjutan): Promise<boolean> => {
        const t = trek.current;
        if (!t?.applyConstraints) return false;
        try {
            await t.applyConstraints({ advanced: [opsi] } as MediaTrackConstraints);
            return true;
        } catch {
            return false;
        }
    }, []);

    const matikan = useCallback(() => {
        cancelAnimationFrame(loop.current);
        if (timerTitik.current) window.clearTimeout(timerTitik.current);
        if (timerFokus.current) window.clearTimeout(timerFokus.current);
        aliran.current?.getTracks().forEach((t) => t.stop());
        aliran.current = null;
        trek.current = null;
        setSenter(false);
        setTitikFokus(null);
        setStatusFokus('');
        setKap(INFO_AWAL);
        setKamera((k) => (k === 'menyala' ? 'mati' : k));
    }, []);
    useEffect(() => matikan, [matikan]);

    // Loop pemindaian: tiap frame kamera digambar ke kanvas lalu dibaca jsQR.
    // Jika zoom digital aktif (kamera tidak punya zoom optik), potong area tengah agar QR tetap tajam.
    const pindaiRef = useRef<() => void>(() => undefined);
    useEffect(() => {
        pindaiRef.current = () => {
            const v = video.current;
            if (!v || !aliran.current) return;
            if (!sibuk.current && v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth) {
                kanvas.current ??= document.createElement('canvas');
                const c = kanvas.current;
                const dz = zoomHwRef.current ? 1 : zoomRef.current;
                const srcW = v.videoWidth / dz;
                const srcH = v.videoHeight / dz;
                const srcX = (v.videoWidth - srcW) / 2;
                const srcY = (v.videoHeight - srcH) / 2;
                const skala = Math.min(1, 880 / srcW);
                c.width = Math.round(srcW * skala);
                c.height = Math.round(srcH * skala);
                const ctx = c.getContext('2d', { willReadFrequently: true });
                if (ctx) {
                    ctx.drawImage(v, srcX, srcY, srcW, srcH, 0, 0, c.width, c.height);
                    const img = ctx.getImageData(0, 0, c.width, c.height);
                    const qr = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
                    if (qr?.data) void periksa({ token: qr.data });
                }
            }
            loop.current = requestAnimationFrame(() => pindaiRef.current());
        };
    }, [periksa]);

    const nyalakan = useCallback(
        async (deviceIdTerpilih?: string) => {
            setErrKamera('');
            if (!navigator.mediaDevices?.getUserMedia) {
                setKamera('gagal');
                setErrKamera('Browser ini tidak mendukung kamera, atau halaman tidak dibuka lewat HTTPS / localhost. Gunakan input kode manual.');
                return;
            }
            // Matikan stream lama dulu jika sedang ganti kamera
            cancelAnimationFrame(loop.current);
            aliran.current?.getTracks().forEach((t) => t.stop());
            aliran.current = null;
            trek.current = null;

            const idTarget = deviceIdTerpilih ?? kameraId;
            const videoConstraint: MediaTrackConstraints = {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                ...(idTarget ? { deviceId: { exact: idTarget } } : { facingMode: { ideal: 'environment' } }),
            };

            try {
                const s = await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
                aliran.current = s;
                const t = s.getVideoTracks()[0] ?? null;
                trek.current = t;

                if (video.current) {
                    video.current.srcObject = s;
                    await video.current.play();
                }

                // Baca kemampuan fokus, zoom, dan senter dari lensa aktif
                const rawKap = (t?.getCapabilities?.() ?? {}) as KapabilitasKamera;
                const rawSet = (t?.getSettings?.() ?? {}) as PengaturanKamera;
                const modes = rawKap.focusMode ?? [];
                const infoBaru: InfoFokus = {
                    bisaAuto: modes.includes('continuous'),
                    bisaSingle: modes.includes('single-shot'),
                    bisaManual: modes.includes('manual') && !!rawKap.focusDistance,
                    jarak: rawKap.focusDistance ?? null,
                    zoomHw: rawKap.zoom ?? null,
                    bisaSenter: !!rawKap.torch,
                };
                setKap(infoBaru);
                zoomHwRef.current = !!infoBaru.zoomHw;

                const zAwal = infoBaru.zoomHw ? (rawSet.zoom ?? infoBaru.zoomHw.min) : 1;
                zoomRef.current = zAwal;
                setZoom(zAwal);
                setSenter(false);

                if (infoBaru.jarak) {
                    setJarakFokus(rawSet.focusDistance ?? infoBaru.jarak.min);
                }

                // Aktifkan autofokus kontinu otomatis jika didukung kamera
                if (infoBaru.bisaAuto) {
                    await terapkan({ focusMode: 'continuous' });
                    setModeFokus('auto');
                    setStatusFokus('Autofokus aktif · ketuk layar untuk fokus ulang');
                } else if (infoBaru.bisaSingle) {
                    await terapkan({ focusMode: 'single-shot' });
                    setModeFokus('auto');
                    setStatusFokus('Ketuk layar kamera untuk memfokuskan QR');
                } else {
                    setModeFokus('auto');
                    setStatusFokus('Kamera fokus tetap · gunakan Zoom agar QR terbaca dari jarak nyaman');
                }

                // Muat daftar semua lensa/kamera yang tersedia (setelah izin diberikan)
                if (navigator.mediaDevices.enumerateDevices) {
                    const semua = await navigator.mediaDevices.enumerateDevices();
                    const cams = semua.filter((d) => d.kind === 'videoinput');
                    setDaftarKamera(cams);
                    if (rawSet.deviceId) setKameraId(rawSet.deviceId);
                }

                sibuk.current = false;
                setKamera('menyala');
                loop.current = requestAnimationFrame(() => pindaiRef.current());
            } catch (e) {
                setKamera('gagal');
                setErrKamera(
                    (e as DOMException).name === 'NotAllowedError'
                        ? 'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, atau gunakan input kode manual.'
                        : 'Kamera tidak dapat dibuka. Gunakan input kode manual.',
                );
            }
        },
        [kameraId, terapkan],
    );

    // Picu fokus ulang pada titik (x, y) ternormalisasi [0..1]
    const fokusKe = useCallback(
        async (nx: number, ny: number, px: number, py: number) => {
            setTitikFokus({ x: px, y: py, id: Date.now() });
            if (timerTitik.current) window.clearTimeout(timerTitik.current);
            timerTitik.current = window.setTimeout(() => setTitikFokus(null), 900);

            if (!trek.current) return;
            setModeFokus('auto');
            setStatusFokus('Memfokuskan kamera...');

            // Coba titik fokus (pointsOfInterest) + single-shot terlebih dahulu
            let ok = false;
            if (kap.bisaSingle) {
                ok = await terapkan({ focusMode: 'single-shot', pointsOfInterest: [{ x: nx, y: ny }] });
                if (!ok) ok = await terapkan({ focusMode: 'single-shot' });
            }
            if (!ok && kap.bisaAuto) {
                ok = await terapkan({ focusMode: 'continuous', pointsOfInterest: [{ x: nx, y: ny }] });
                if (!ok) ok = await terapkan({ focusMode: 'continuous' });
            }

            // Kembalikan ke autofokus kontinu setelah 1,2 detik agar kamera tetap responsif
            if (kap.bisaSingle && kap.bisaAuto) {
                if (timerFokus.current) window.clearTimeout(timerFokus.current);
                timerFokus.current = window.setTimeout(() => {
                    void terapkan({ focusMode: 'continuous' });
                }, 1200);
            }

            setStatusFokus(
                ok
                    ? 'Fokus diperbarui · arahkan QR ke dalam bingkai'
                    : 'Kamera ini tidak mendukung atur fokus via browser · atur jarak atau gunakan Zoom',
            );
        },
        [kap.bisaAuto, kap.bisaSingle, terapkan],
    );

    const ketukKamera = (e: MouseEvent<HTMLDivElement>) => {
        if (kamera !== 'menyala') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const nx = Math.max(0, Math.min(1, px / rect.width));
        const ny = Math.max(0, Math.min(1, py / rect.height));
        void fokusKe(nx, ny, px, py);
    };

    const fokusTengah = () => {
        const el = video.current;
        const w = el?.clientWidth ?? 200;
        const h = el?.clientHeight ?? 150;
        void fokusKe(0.5, 0.5, w / 2, h / 2);
    };

    const ubahModeFokus = async (mode: 'auto' | 'manual') => {
        setModeFokus(mode);
        if (mode === 'auto') {
            await terapkan({ focusMode: kap.bisaAuto ? 'continuous' : 'single-shot' });
            setStatusFokus('Mode autofokus aktif');
        } else if (kap.jarak) {
            await terapkan({ focusMode: 'manual', focusDistance: jarakFokus });
            setStatusFokus('Mode fokus manual aktif · geser pengatur jarak fokus');
        }
    };

    const ubahJarakFokus = async (nilai: number) => {
        setJarakFokus(nilai);
        setModeFokus('manual');
        await terapkan({ focusMode: 'manual', focusDistance: nilai });
    };

    const ubahZoom = async (nilai: number) => {
        zoomRef.current = nilai;
        setZoom(nilai);
        if (kap.zoomHw) {
            await terapkan({ zoom: nilai });
        }
    };

    const ubahSenter = async () => {
        const baru = !senter;
        const ok = await terapkan({ torch: baru });
        if (ok) setSenter(baru);
        else toast('Senter tidak didukung pada lensa ini.', 'info');
    };

    const berikutnya = () => {
        setHasil(null);
        setGagal('');
        setKode('');
        sibuk.current = false;
    };

    const manual = (e: FormEvent) => {
        e.preventDefault();
        if (!kode.trim()) return;
        void periksa({ kode: kode.trim().toUpperCase() });
    };

    const catatNaik = async () => {
        if (!hasil || !pilih.length) return;
        setMencatat(true);
        try {
            const r = await api<{ dicatat: number; pesanan: Pesanan }>('/staf/boarding/naik', { json: { pemesanan_id: hasil.pesanan.id, penumpang_ids: pilih } });
            toast(`${r.dicatat} penumpang tercatat naik kapal.`);
            setHasil({ ...hasil, pesanan: r.pesanan, semua_sudah_naik: r.pesanan.penumpang.every((x) => x.naik_pada) });
            setPilih([]);
        } catch (e) {
            toast(pesanError(e), 'danger');
        } finally {
            setMencatat(false);
        }
    };

    const p = hasil?.pesanan;
    const bisaNaik = !!p && p.tanggal === hariIni() && !hasil?.semua_sudah_naik && p.keberangkatan?.status !== 'dibatalkan';
    const zoomMin = kap.zoomHw ? kap.zoomHw.min : 1;
    const zoomMax = kap.zoomHw ? Math.min(kap.zoomHw.max, 4) : 3;
    const zoomStep = kap.zoomHw ? kap.zoomHw.step || 0.1 : 0.1;

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Scan Boarding" sub="Pindai QR e-tiket penumpang. Setiap penumpang hanya bisa tercatat naik satu kali." />
            <div className="split">
                <section className="card">
                    <h2 className="card-subtitle">
                        <Ikon nama="qr-code" />
                        Kamera
                    </h2>
                    <div
                        className="scan-wrap scan-tappable"
                        hidden={kamera !== 'menyala'}
                        onClick={ketukKamera}
                        title="Ketuk area kamera untuk memfokuskan"
                    >
                        <video
                            ref={video}
                            playsInline
                            muted
                            aria-label="Pratinjau kamera"
                            style={!kap.zoomHw && zoom > 1 ? { transform: `scale(${zoom})` } : undefined}
                        />
                        <div className="bingkai" aria-hidden="true" />
                        {titikFokus && (
                            <span
                                key={titikFokus.id}
                                className="focus-ring"
                                style={{ left: `${titikFokus.x}px`, top: `${titikFokus.y}px` }}
                                aria-hidden="true"
                            />
                        )}
                        <div className="info">
                            {memeriksa
                                ? 'Memeriksa tiket...'
                                : hasil || gagal
                                  ? 'Tekan Scan Berikutnya untuk lanjut'
                                  : statusFokus || 'Arahkan QR ke dalam bingkai · ketuk untuk fokus'}
                        </div>
                    </div>

                    {kamera === 'menyala' && (
                        <div className="cam-controls">
                            <div className="cam-btn-row">
                                <button type="button" className="btn btn-outline btn-sm" onClick={fokusTengah}>
                                    <Ikon nama="refresh" />
                                    Fokus Ulang
                                </button>
                                {kap.bisaManual && (
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${modeFokus === 'manual' ? 'btn-primary' : 'btn-outline'}`}
                                        onClick={() => void ubahModeFokus(modeFokus === 'manual' ? 'auto' : 'manual')}
                                    >
                                        <Ikon nama="eye" />
                                        {modeFokus === 'manual' ? 'Fokus: Manual' : 'Fokus: Auto'}
                                    </button>
                                )}
                                {kap.bisaSenter && (
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${senter ? 'btn-primary' : 'btn-outline'}`}
                                        onClick={() => void ubahSenter()}
                                    >
                                        <Ikon nama="zap" />
                                        {senter ? 'Senter: Nyala' : 'Senter'}
                                    </button>
                                )}
                            </div>

                            {kap.bisaManual && kap.jarak && modeFokus === 'manual' && (
                                <label className="cam-slider">
                                    <span>
                                        Jarak Fokus <strong>{jarakFokus.toFixed(2)} m</strong>
                                    </span>
                                    <input
                                        type="range"
                                        min={kap.jarak.min}
                                        max={kap.jarak.max}
                                        step={kap.jarak.step || 0.05}
                                        value={jarakFokus}
                                        onChange={(e) => void ubahJarakFokus(Number(e.target.value))}
                                    />
                                </label>
                            )}

                            <label className="cam-slider">
                                <span>
                                    Zoom {kap.zoomHw ? '(Lensa)' : '(Digital)'} <strong>{zoom.toFixed(1)}×</strong>
                                </span>
                                <input
                                    type="range"
                                    min={zoomMin}
                                    max={zoomMax}
                                    step={zoomStep}
                                    value={zoom}
                                    onChange={(e) => void ubahZoom(Number(e.target.value))}
                                />
                            </label>

                            {daftarKamera.length > 1 && (
                                <div className="cam-select">
                                    <label htmlFor="pilih-kamera">Lensa / Kamera</label>
                                    <select
                                        id="pilih-kamera"
                                        className="input"
                                        value={kameraId}
                                        onChange={(e) => {
                                            setKameraId(e.target.value);
                                            void nyalakan(e.target.value);
                                        }}
                                    >
                                        {daftarKamera.map((c, idx) => (
                                            <option key={c.deviceId} value={c.deviceId}>
                                                {c.label || `Kamera ${idx + 1}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    )}

                    {errKamera && (
                        <Alert jenis="warning" className="mb-1">
                            {errKamera}
                        </Alert>
                    )}
                    <div className="aksi-row mt-1">
                        {kamera === 'menyala' ? (
                            <button type="button" className="btn btn-outline btn-block" onClick={matikan}>
                                Matikan Kamera
                            </button>
                        ) : (
                            <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => void nyalakan()}>
                                <Ikon nama="qr-code" />
                                Nyalakan Kamera
                            </button>
                        )}
                    </div>
                    <div className="divider-text">atau ketik kode booking</div>
                    <form className="inline-form dua" onSubmit={manual}>
                        <label htmlFor="kode-manual" className="sr-only">
                            Kode booking
                        </label>
                        <input
                            id="kode-manual"
                            className="input"
                            placeholder="TKY-261118-0458"
                            autoCapitalize="characters"
                            value={kode}
                            onChange={(e) => setKode(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary" disabled={memeriksa}>
                            Periksa
                        </button>
                    </form>
                </section>

                <section className={`card hasil-scan${p ? ' ok' : gagal ? ' gagal' : ''}`} aria-live="assertive">
                    <h2 className="card-subtitle">
                        <Ikon nama="ticket" />
                        Hasil Pemeriksaan
                    </h2>
                    {memeriksa && <p className="muted">Memeriksa tiket...</p>}
                    {!memeriksa && !p && !gagal && <p className="muted">Belum ada tiket yang dipindai.</p>}
                    {gagal && (
                        <>
                            <Alert jenis="danger">
                                <strong>DITOLAK.</strong> {gagal}
                            </Alert>
                            <button type="button" className="btn btn-outline btn-block mt-1" onClick={berikutnya}>
                                Scan Berikutnya
                            </button>
                        </>
                    )}
                    {p && (
                        <>
                            {hasil.semua_sudah_naik ? (
                                <Alert jenis="warning" className="mb-1">
                                    <strong>Semua penumpang tiket ini sudah tercatat naik.</strong> Scan kedua ditolak.
                                </Alert>
                            ) : (
                                <Alert jenis="success" className="mb-1">
                                    <strong>TIKET VALID</strong> · {p.kode_booking}
                                </Alert>
                            )}
                            {hasil.peringatan.map((w) => (
                                <Alert key={w} jenis="warning" className="mb-1">
                                    {w}
                                </Alert>
                            ))}
                            <p className="mb-1">
                                <strong>{p.kapal}</strong> → {p.tujuan_label}
                                <br />
                                {tanggalPendek(p.tanggal)} · {jam(p.berangkat)} WITA · {p.dermaga} · {penumpangTeks(p.jumlah_penumpang, p.jumlah_bayi)}
                            </p>
                            {p.penumpang.map((x) => (
                                <label key={x.id} className="cek-naik">
                                    <input
                                        type="checkbox"
                                        disabled={!!x.naik_pada}
                                        checked={!!x.naik_pada || pilih.includes(x.id)}
                                        onChange={(e) => setPilih((l) => (e.target.checked ? [...l, x.id] : l.filter((i) => i !== x.id)))}
                                    />
                                    <span>
                                        {x.nama} <small className="muted">· Kursi {x.kursi}</small>
                                    </span>
                                    {x.naik_pada && <span className="badge badge-success">Naik {jam(x.naik_pada.slice(11, 16))}</span>}
                                </label>
                            ))}
                            <div className={`aksi-row mt-1${bisaNaik ? ' dua' : ''}`}>
                                <button type="button" className="btn btn-outline btn-block" onClick={berikutnya}>
                                    Scan Berikutnya
                                </button>
                                {bisaNaik && (
                                    <button type="button" className="btn btn-success btn-block" disabled={mencatat || !pilih.length} onClick={() => void catatNaik()}>
                                        <Proses sedang={mencatat}>
                                            <Ikon nama="circle-check" />
                                            Catat Naik ({pilih.length})
                                        </Proses>
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
