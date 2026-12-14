import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Avatar, Footer, Sidebar, TombolTema, useSidebar } from '../components/Layout';
import { useSesi } from '../konteks/Sesi';
import { api } from '../lib/api';
import { LABEL_PERAN, type Peran, type Ringkasan } from '../lib/tipe';

export type MenuPortal = { href: string; ikon: string; teks: string; peran: Peran[] };

export const MENU_PORTAL: MenuPortal[] = [
    { href: '/portal', ikon: 'dashboard', teks: 'Dashboard', peran: ['admin', 'agen', 'petugas'] },
    { href: '/portal/verifikasi', ikon: 'circle-check', teks: 'Verifikasi', peran: ['admin'] },
    { href: '/portal/pesanan', ikon: 'ticket', teks: 'Pesanan', peran: ['admin', 'agen'] },
    { href: '/portal/booking', ikon: 'plus', teks: 'Booking', peran: ['admin', 'agen'] },
    { href: '/portal/keberangkatan', ikon: 'clock', teks: 'Keberangkatan', peran: ['admin', 'agen'] },
    { href: '/portal/scan', ikon: 'qr-code', teks: 'Scan QR', peran: ['admin', 'petugas'] },
    { href: '/portal/manifes', ikon: 'list', teks: 'Manifes', peran: ['admin', 'petugas'] },
    { href: '/portal/laporan', ikon: 'file-text', teks: 'Laporan', peran: ['admin', 'agen'] },
    { href: '/portal/master', ikon: 'ship', teks: 'Data Master', peran: ['admin'] },
];

/** Layout portal staf (Admin, Agen Mitra, Petugas): menu tab sesuai peran. */
export function PortalLayout() {
    const { pengguna, keluar } = useSesi();
    const { buka, setBuka, tutup, menuRef } = useSidebar();
    const navigate = useNavigate();
    const lokasi = useLocation();
    const [antre, setAntre] = useState(0);
    const peran = pengguna!.peran;
    const menu = MENU_PORTAL.filter((m) => m.peran.includes(peran));

    // Jumlah antrean verifikasi untuk lencana di tab (admin).
    useEffect(() => {
        if (peran !== 'admin') return;
        api<Ringkasan>('/staf/ringkasan')
            .then((r) => setAntre((r.menunggu_verifikasi_online ?? 0) + (r.menunggu_konfirmasi_agen ?? 0)))
            .catch(() => undefined);
    }, [peran, lokasi.pathname]);

    const keluarAkun = async () => {
        setBuka(false);
        await keluar();
        navigate('/portal/masuk', { replace: true });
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
                <Link className="brand" to="/portal">
                    <img src="/logo.svg" alt="" width={50} height={50} />
                    <span className="brand-name">Portal E-Ticketing Tengkayu</span>
                </Link>
                <div className="header-akun">
                    <span className="peran-tag hide-sm">{LABEL_PERAN[peran]}</span>
                    <span className="avatar-link" title={`${pengguna!.nama} · ${LABEL_PERAN[peran]}`}>
                        <Avatar pengguna={pengguna!} />
                    </span>
                </div>
            </header>
            <nav className="admin-nav no-print" aria-label="Navigasi portal">
                <div className="admin-nav-inner">
                    {menu.map((m) => (
                        <NavLink key={m.href} to={m.href} end={m.href === '/portal'}>
                            <Ikon nama={m.ikon} kelas="ic-sm" />
                            {m.teks}
                            {m.href === '/portal/verifikasi' && antre > 0 && (
                                <span className="count" aria-label={`${antre} menunggu`}>
                                    {antre}
                                </span>
                            )}
                        </NavLink>
                    ))}
                    <span className="spacer" />
                    <button type="button" onClick={keluarAkun}>
                        <Ikon nama="log-out" kelas="ic-sm" />
                        Keluar
                    </button>
                </div>
            </nav>

            <Sidebar
                buka={buka}
                onTutup={tutup}
                foot={
                    <>
                        <div className="akun-box">
                            <Avatar pengguna={pengguna!} besar />
                            <div>
                                <strong>{pengguna!.nama}</strong>
                                <small>
                                    {LABEL_PERAN[peran]} · {pengguna!.username}
                                </small>
                            </div>
                        </div>
                        <TombolTema />
                        <button type="button" className="btn btn-outline btn-block" style={{ marginTop: '.75rem' }} onClick={keluarAkun}>
                            <Ikon nama="log-out" />
                            Keluar
                        </button>
                    </>
                }
            >
                {menu.map((m) => (
                    <li key={m.href}>
                        <NavLink to={m.href} end={m.href === '/portal'}>
                            <Ikon nama={m.ikon} />
                            {m.teks}
                        </NavLink>
                    </li>
                ))}
                <li>
                    <Link to="/" target="_blank" rel="noopener">
                        <Ikon nama="external" />
                        Lihat Situs Penumpang
                    </Link>
                </li>
            </Sidebar>

            <Outlet />
            <Footer />
        </>
    );
}

/** Judul halaman portal. */
export function JudulPortal({ judul, sub, children }: { judul: string; sub?: string; children?: ReactNode }) {
    return (
        <div className="admin-title">
            <div>
                <h1>{judul}</h1>
                {sub && <p>{sub}</p>}
            </div>
            {children}
        </div>
    );
}
