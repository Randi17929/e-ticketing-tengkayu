import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Ikon } from './Ikon';

export function Memuat({ teks = 'Memuat data...' }: { teks?: string }) {
    return (
        <div className="state" role="status">
            <div className="spinner" />
            <p>{teks}</p>
        </div>
    );
}

export function Gagal({ pesan, onUlang }: { pesan: string; onUlang?: () => void }) {
    return (
        <div className="state state-error" role="alert">
            <Ikon nama="alert" kelas="ic-xl" />
            <p>{pesan}</p>
            {onUlang && (
                <button type="button" className="btn btn-outline btn-sm" onClick={onUlang}>
                    <Ikon nama="refresh" />
                    Coba Muat Ulang
                </button>
            )}
        </div>
    );
}

export function Kosong({ pesan, ikon = 'search', children }: { pesan: string; ikon?: string; children?: ReactNode }) {
    return (
        <div className="state">
            <Ikon nama={ikon} kelas="ic-xl" />
            <p>{pesan}</p>
            {children}
        </div>
    );
}

type JenisAlert = 'info' | 'success' | 'warning' | 'danger';
export function Alert({ jenis, ikon, children, className = '' }: { jenis: JenisAlert; ikon?: string; children: ReactNode; className?: string }) {
    const ikonBawaan = { info: 'info', success: 'circle-check', warning: 'alert', danger: 'alert' }[jenis];
    return (
        <div className={`alert alert-${jenis} ${className}`.trim()} role={jenis === 'danger' ? 'alert' : undefined}>
            <Ikon nama={ikon ?? ikonBawaan} />
            <div>{children}</div>
        </div>
    );
}

/** Isi tombol saat proses berjalan. */
export function Proses({ sedang, teks = 'Memproses...', children }: { sedang: boolean; teks?: string; children: ReactNode }) {
    if (!sedang) return <>{children}</>;
    return (
        <>
            <span className="spinner" style={{ width: '1.1rem', height: '1.1rem', borderWidth: 2 }} />
            {teks}
        </>
    );
}

/**
 * Modal memakai <dialog> bawaan browser: fokus terkunci di dalam modal dan tombol Esc menutup.
 */
export function Modal({
    judul,
    ikon = 'ticket',
    onTutup,
    children,
    aksi,
    lebar = false,
}: {
    judul: string;
    ikon?: string;
    onTutup: () => void;
    children: ReactNode;
    aksi?: ReactNode;
    lebar?: boolean;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const tutupRef = useRef(onTutup);
    useEffect(() => {
        tutupRef.current = onTutup;
    });
    useEffect(() => {
        const d = ref.current;
        if (!d) return;
        if (!d.open) d.showModal();
        const saatTutup = () => tutupRef.current();
        d.addEventListener('close', saatTutup);
        return () => d.removeEventListener('close', saatTutup);
    }, []);
    const idJudul = useId();

    return (
        <dialog
            ref={ref}
            className={`modal${lebar ? ' modal-wide' : ''}`}
            aria-labelledby={idJudul}
            onClick={(e) => {
                if (e.target === e.currentTarget) ref.current?.close();
            }}
        >
            <div className="modal-card">
                <div className="modal-head">
                    <Ikon nama={ikon} />
                    <h2 id={idJudul}>{judul}</h2>
                    <button type="button" className="modal-close" aria-label="Tutup" onClick={() => ref.current?.close()}>
                        <Ikon nama="x" />
                    </button>
                </div>
                <div className="modal-body">{children}</div>
                {aksi && <div className="modal-foot">{aksi}</div>}
            </div>
        </dialog>
    );
}

/** Hitung mundur berbasis "sisa detik" dari server. */
export function useHitungMundur(sisaDetik: number | null | undefined, onHabis?: () => void): number | null {
    const [sisa, setSisa] = useState<number | null>(sisaDetik ?? null);
    const habisRef = useRef(onHabis);
    useEffect(() => {
        habisRef.current = onHabis;
    });
    useEffect(() => {
        if (sisaDetik === null || sisaDetik === undefined) {
            setSisa(null);
            return;
        }
        const akhir = Date.now() + sisaDetik * 1000;
        setSisa(sisaDetik);
        let sudah = false;
        const t = window.setInterval(() => {
            const s = Math.max(0, Math.round((akhir - Date.now()) / 1000));
            setSisa(s);
            if (s === 0 && !sudah) {
                sudah = true;
                window.clearInterval(t);
                habisRef.current?.();
            }
        }, 1000);
        return () => window.clearInterval(t);
    }, [sisaDetik]);
    // Sebelum efek berjalan (render pertama), pakai nilai dari server agar tidak sempat tampil 00:00.
    if (sisaDetik === null || sisaDetik === undefined) return null;
    return sisa ?? sisaDetik;
}

export function useJudul(judul: string) {
    useEffect(() => {
        document.title = judul ? `${judul} · E-Ticketing Tengkayu` : 'E-Ticketing Speedboat Tengkayu';
    }, [judul]);
}

export function Baris({ label, children, kelas }: { label: string; children: ReactNode; kelas?: string }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd className={kelas}>{children}</dd>
        </div>
    );
}
