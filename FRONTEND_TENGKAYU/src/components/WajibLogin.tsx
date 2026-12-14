import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useSesi } from '../konteks/Sesi';
import { LABEL_PERAN, type Peran } from '../lib/tipe';
import { Ikon } from './Ikon';
import { Memuat } from './Ui';

/** Halaman yang hanya boleh dibuka setelah login dengan peran tertentu. */
export function WajibLogin({ peran, ke, children }: { peran: Peran[]; ke: string; children: ReactNode }) {
    const { pengguna, memuat } = useSesi();
    const lokasi = useLocation();
    if (memuat) {
        return (
            <main className="page">
                <Memuat teks="Memeriksa sesi login..." />
            </main>
        );
    }
    const kembali = encodeURIComponent(lokasi.pathname + lokasi.search);
    if (!pengguna) return <Navigate to={`${ke}?kembali=${kembali}`} replace />;
    if (peran.includes(pengguna.peran)) return <>{children}</>;

    // Sudah login tetapi perannya tidak sesuai.
    if (pengguna.peran !== 'penumpang' && peran.includes('penumpang')) return <Navigate to={`/masuk?kembali=${kembali}`} replace />;
    return (
        <main id="konten" className="page page-narrow">
            <section className="card">
                <div className="state state-error" role="alert">
                    <Ikon nama="lock" kelas="ic-xl" />
                    <p>Halaman ini tidak tersedia untuk peran {LABEL_PERAN[pengguna.peran]}.</p>
                    <Link to={pengguna.peran === 'penumpang' ? '/' : '/portal'} className="btn btn-primary">
                        Kembali
                    </Link>
                </div>
            </section>
        </main>
    );
}
