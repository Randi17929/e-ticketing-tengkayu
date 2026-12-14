import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Memuat, Proses, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { amankanKembali } from '../lib/kembali';
import type { Pengguna } from '../lib/tipe';

/** Login staf: username + password (akun dibuat admin). */
export default function MasukStaf() {
    useJudul('Masuk Portal');
    const { pengguna, memuat, masuk, keluar } = useSesi();
    const navigate = useNavigate();
    const [param] = useSearchParams();
    const kembali = amankanKembali(param.get('kembali'), '/portal');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [lihat, setLihat] = useState(false);
    const [error, setError] = useState('');
    const [proses, setProses] = useState(false);

    if (memuat) {
        return (
            <main className="login-wrap">
                <Memuat teks="Memeriksa sesi login..." />
            </main>
        );
    }
    if (pengguna && pengguna.peran !== 'penumpang') return <Navigate to={kembali.startsWith('/portal') ? kembali : '/portal'} replace />;

    const kirim = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (!username.trim() || !password) {
            setError('Isi username dan password.');
            return;
        }
        setProses(true);
        try {
            const p = await api<Pengguna>('/auth/staf', { json: { username: username.trim(), password } });
            masuk(p);
            navigate(kembali.startsWith('/portal') ? kembali : '/portal', { replace: true });
        } catch (err) {
            setError(pesanError(err));
            setPassword('');
        } finally {
            setProses(false);
        }
    };

    return (
        <main id="konten" className="login-wrap">
            <section className="card login-card" aria-labelledby="judul-portal">
                <img className="logo" src="/logo.svg" alt="" width={56} height={56} />
                <h1 id="judul-portal">Portal Admin / Agen Mitra</h1>
                <p>Khusus Admin, Agen Mitra, dan Petugas Pelabuhan Tengkayu.</p>

                {pengguna && (
                    <Alert jenis="warning" className="mb-1">
                        Anda sedang masuk sebagai penumpang ({pengguna.email}).{' '}
                        <button type="button" className="btn-link" onClick={() => void keluar()}>
                            Keluar dulu
                        </button>
                    </Alert>
                )}
                {error && (
                    <Alert jenis="danger" className="mb-1">
                        {error}
                    </Alert>
                )}
                <form onSubmit={kirim} noValidate>
                    <div className="field">
                        <label htmlFor="username">Username</label>
                        <div className="input-wrap">
                            <Ikon nama="users" />
                            <input
                                id="username"
                                className="input"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <div className="input-wrap">
                            <Ikon nama="lock" />
                            <input
                                id="password"
                                className="input"
                                type={lihat ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <label className="checkbox" style={{ marginTop: '.5rem' }}>
                            <input type="checkbox" checked={lihat} onChange={(e) => setLihat(e.target.checked)} />
                            <span>Tampilkan password</span>
                        </label>
                    </div>
                    <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={proses}>
                        <Proses sedang={proses}>
                            <Ikon nama="lock" />
                            Masuk
                        </Proses>
                    </button>
                </form>
                <div className="center-link">
                    <Link to="/" className="btn-link">
                        <Ikon nama="arrow-left" />
                        Kembali ke situs penumpang
                    </Link>
                </div>
            </section>
        </main>
    );
}
