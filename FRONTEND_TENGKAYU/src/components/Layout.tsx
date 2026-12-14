import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useSesi } from '../konteks/Sesi';
import { gantiTema, temaSekarang } from '../konteks/Tema';
import { inisial } from '../lib/format';
import type { Pengguna } from '../lib/tipe';
import { Ikon } from './Ikon';

export function Avatar({ pengguna, besar = false }: { pengguna: Pengguna; besar?: boolean }) {
    const [gagal, setGagal] = useState(false);
    const kelas = `avatar${besar ? ' avatar-lg' : ''}`;
    if (pengguna.avatar_url && !gagal) {
        return <img className={kelas} src={pengguna.avatar_url} alt="" referrerPolicy="no-referrer" onError={() => setGagal(true)} />;
    }
    return (
        <span className={kelas} aria-hidden="true">
            {inisial(pengguna.nama)}
        </span>
    );
}

export function TombolTema() {
    const [tema, setTema] = useState(temaSekarang());
    const gelap = tema === 'dark';
    return (
        <button
            type="button"
            className="btn btn-outline btn-block"
            aria-pressed={gelap}
            title={gelap ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            onClick={() => setTema(gantiTema())}
        >
            <Ikon nama={gelap ? 'sun' : 'moon'} />
            Mode Tampilan
        </button>
    );
}

/** Sidebar (02 Menu Sidebar) dengan fokus & tombol Esc. */
export function Sidebar({ buka, onTutup, children, foot }: { buka: boolean; onTutup: () => void; children: ReactNode; foot?: ReactNode }) {
    const tutupRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!buka) return;
        document.body.classList.add('no-scroll');
        tutupRef.current?.focus();
        const esc = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
        document.addEventListener('keydown', esc);
        return () => {
            document.body.classList.remove('no-scroll');
            document.removeEventListener('keydown', esc);
        };
    }, [buka, onTutup]);

    return (
        <>
            <nav id="sidebar" className={`sidebar${buka ? ' active' : ''}`} aria-label="Menu utama" aria-hidden={!buka} inert={!buka}>
                <button ref={tutupRef} type="button" className="sidebar-close" aria-label="Tutup menu" onClick={onTutup}>
                    <Ikon nama="x" kelas="ic-lg" />
                </button>
                <div className="sidebar-head">
                    <img src="/logo.svg" alt="" width={50} height={50} />
                    <strong>E-Ticketing</strong>
                </div>
                <ul className="sidebar-nav">{children}</ul>
                <div className="sidebar-foot">{foot}</div>
            </nav>
            <div className={`overlay${buka ? ' active' : ''}`} aria-hidden="true" onClick={onTutup} />
        </>
    );
}

export function Footer() {
    return (
        <footer className="site-footer">
            <p>
                © 2026 - Rancang Bangun Sistem Informasi E-Ticketing Speedboat
                <br />
                Proyek Pemrograman Web - Teknik Komputer
            </p>
        </footer>
    );
}

export function useSidebar() {
    const [buka, setBuka] = useState(false);
    const lokasi = useLocation();
    const menuRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        setBuka(false);
    }, [lokasi.pathname]);
    const tutup = () => {
        setBuka(false);
        menuRef.current?.focus();
    };
    return { buka, setBuka, tutup, menuRef };
}

const MENU: [string, string, string][] = [
    ['/', 'home', 'Beranda (Cari Tiket)'],
    ['/pesanan', 'ticket', 'Pesanan Saya'],
    ['/info-jadwal', 'calendar', 'Info Jadwal & Tarif Reguler'],
    ['/panduan-pembayaran', 'credit-card', 'Panduan Pembayaran'],
    ['/syarat-ketentuan', 'file-text', 'Syarat & Ketentuan Penumpang'],
    ['/bantuan', 'phone', 'Bantuan CS / WhatsApp'],
];

/** Layout halaman penumpang: header, menu sidebar, footer. */
export function LayoutPenumpang() {
    const { pengguna, keluar } = useSesi();
    const { buka, setBuka, tutup, menuRef } = useSidebar();
    const navigate = useNavigate();
    const lokasi = useLocation();
    const staf = pengguna && pengguna.peran !== 'penumpang';
    const linkMasuk = `/masuk?kembali=${encodeURIComponent(lokasi.pathname + lokasi.search)}`;

    const keluarAkun = async () => {
        setBuka(false);
        await keluar();
        navigate('/');
    };

    return (
        <>
            <a className="skip-link" href="#konten">
                Lewati ke konten utama
            </a>
            <header className="site-header">
                <button ref={menuRef} type="button" className="menu-btn" aria-label="Buka menu" aria-expanded={buka} aria-controls="sidebar" onClick={() => setBuka(true)}>
                    <Ikon nama="menu" />
                </button>
                <Link className="brand" to="/">
                    <img src="/logo.svg" alt="" width={50} height={50} />
                    <span className="brand-name">E-Ticketing Tengkayu</span>
                </Link>
                <div className="header-akun">
                    {pengguna ? (
                        <Link to={staf ? '/portal' : '/pesanan'} className="avatar-link" title={`${pengguna.nama} (${staf ? 'Portal staf' : 'Pesanan Saya'})`} aria-label={`Akun ${pengguna.nama}`}>
                            <Avatar pengguna={pengguna} />
                        </Link>
                    ) : (
                        lokasi.pathname !== '/masuk' && (
                            <Link to={linkMasuk} className="btn btn-outline btn-masuk">
                                Masuk
                            </Link>
                        )
                    )}
                </div>
            </header>

            <Sidebar
                buka={buka}
                onTutup={tutup}
                foot={
                    <>
                        {pengguna && (
                            <div className="akun-box">
                                <Avatar pengguna={pengguna} besar />
                                <div>
                                    <strong>{pengguna.nama}</strong>
                                    <small>{pengguna.email ?? pengguna.username}</small>
                                </div>
                            </div>
                        )}
                        <TombolTema />
                        {pengguna ? (
                            <button type="button" className="btn btn-outline btn-block" style={{ marginTop: '.75rem' }} onClick={keluarAkun}>
                                <Ikon nama="log-out" />
                                Keluar
                            </button>
                        ) : (
                            <Link to={linkMasuk} className="btn btn-primary btn-block" style={{ marginTop: '.75rem' }}>
                                Masuk dengan Google
                            </Link>
                        )}
                        <Link to={staf ? '/portal' : '/portal/masuk'} className="link-portal">
                            <Ikon nama="lock" />
                            Portal Admin
                        </Link>
                    </>
                }
            >
                {MENU.map(([href, ikon, teks]) => (
                    <li key={href}>
                        <NavLink to={href} end={href === '/'}>
                            <Ikon nama={ikon} />
                            {teks}
                        </NavLink>
                    </li>
                ))}
            </Sidebar>

            <Outlet />
            <Footer />
        </>
    );
}
