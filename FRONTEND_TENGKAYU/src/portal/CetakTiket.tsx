import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { cetakTiket, Tiket } from '../components/Tiket';
import { Alert, Gagal, Memuat, useJudul } from '../components/Ui';
import { api, pesanError } from '../lib/api';
import type { Pesanan } from '../lib/tipe';

/** Cetak e-tiket oleh Agen Mitra / admin (penumpang tanpa email). */
export default function CetakTiket() {
    const { id = '' } = useParams();
    const [p, setP] = useState<Pesanan | null>(null);
    const [gagal, setGagal] = useState('');
    useJudul(p ? `E-Tiket ${p.kode_booking}` : 'Cetak E-Tiket');
    useEffect(() => {
        api<Pesanan>(`/staf/pesanan/${encodeURIComponent(id)}`)
            .then(setP)
            .catch((e) => setGagal(pesanError(e)));
    }, [id]);

    return (
        <main id="konten" className="page page-narrow">
            <Link to={`/portal/pesanan/${id}`} className="back-link no-print">
                <Ikon nama="arrow-left" />
                Detail Pesanan
            </Link>
            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} />
                </section>
            ) : !p ? (
                <Memuat teks="Menyiapkan e-tiket..." />
            ) : !p.tiket_tersedia ? (
                <Alert jenis="warning">E-tiket belum tersedia. Status: {p.status_label}.</Alert>
            ) : (
                <>
                    <Tiket p={p} />
                    <div className="ticket-actions no-print">
                        <button type="button" className="btn btn-primary btn-lg" onClick={() => cetakTiket(p.kode_booking)}>
                            <Ikon nama="printer" />
                            Cetak / Simpan PDF
                        </button>
                    </div>
                </>
            )}
        </main>
    );
}
