import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Memuat, useJudul } from '../components/Ui';
import { useInfo } from '../konteks/Info';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { pasangTombolGoogle } from '../lib/google';
import { amankanKembali } from '../lib/kembali';
import type { Pengguna } from '../lib/tipe';

/** Login penumpang: akun Google (email diambil dari Google, tidak perlu diketik saat memesan). */
export default function Masuk() {
    useJudul('Masuk');
    const info = useInfo();
    const { pengguna, memuat, masuk, keluar } = useSesi();
    const navigate = useNavigate();
    const [param] = useSearchParams();
    const kembali = amankanKembali(param.get('kembali'), '/pesanan');

    const wadahGoogle = useRef<HTMLDivElement>(null);
    const [error, setError] = useState('');
    const [proses, setProses] = useState(false);

    useEffect(() => {
        const el = wadahGoogle.current;
        if (!el || !info.google_client_id || pengguna) return;
        pasangTombolGoogle(el, info.google_client_id, async (credential) => {
            setError('');
            setProses(true);
            try {
                const p = await api<Pengguna>('/auth/google', { json: { credential } });
                masuk(p);
                navigate(kembali, { replace: true });
            } catch (e) {
                setError(pesanError(e));
            } finally {
                setProses(false);
            }
        }).catch((e: Error) => setError(e.message));
    }, [info.google_client_id, pengguna, masuk, navigate, kembali]);

    if (memuat) {
        return (
            <main className="login-wrap">
                <Memuat teks="Memeriksa sesi login..." />
            </main>
        );
    }
    if (pengguna?.peran === 'penumpang') return <Navigate to={kembali} replace />;

    return (
        <main id="konten" className="login-wrap">
            <section className="card login-card" aria-labelledby="judul-masuk">
                <img className="logo" src="/logo.svg" alt="" width={56} height={56} />
                <h1 id="judul-masuk">Masuk ke E-Ticketing</h1>
                <p>Masuk untuk memesan tiket, mengunggah bukti bayar, dan membuka e-tiket Anda.</p>

                {pengguna ? (
                    <>
                        <Alert jenis="warning">
                            Anda sedang masuk sebagai staf (<strong>{pengguna.nama}</strong>). Keluar dulu untuk memesan sebagai penumpang.
                        </Alert>
                        <div className="aksi-row dua mt-1">
                            <Link to="/portal" className="btn btn-outline btn-block">
                                Ke Portal
                            </Link>
                            <button type="button" className="btn btn-primary btn-block" onClick={() => void keluar()}>
                                <Ikon nama="log-out" />
                                Keluar
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <ul className="checklist manfaat">
                            <li>
                                <Ikon nama="check" />
                                Email tiket otomatis dari akun Google Anda
                            </li>
                            <li>
                                <Ikon nama="check" />
                                Semua pesanan tersimpan di menu Pesanan Saya
                            </li>
                            <li>
                                <Ikon nama="check" />
                                Kursi terkunci untuk akun Anda, tidak bentrok dengan pemesan lain
                            </li>
                        </ul>

                        {error && (
                            <Alert jenis="danger" className="mb-1">
                                {error}
                            </Alert>
                        )}

                        {info.google_client_id ? (
                            <>
                                <div ref={wadahGoogle} className="google-wrap" aria-busy={proses}>
                                    <span className="muted">Memuat tombol Google...</span>
                                </div>
                                {proses && <p className="center-link muted">Memproses login...</p>}
                            </>
                        ) : (
                            <Alert jenis="info">
                                Login Google belum diaktifkan di server ini (<code>GOOGLE_CLIENT_ID</code> di <code>.env</code> backend masih kosong).
                            </Alert>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}
