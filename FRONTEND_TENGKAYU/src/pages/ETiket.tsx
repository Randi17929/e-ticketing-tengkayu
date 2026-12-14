import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { cetakTiket, Tiket } from '../components/Tiket';
import { Alert, Gagal, Memuat, useJudul } from '../components/Ui';
import { api, pesanError } from '../lib/api';
import type { Pesanan } from '../lib/tipe';

/** 08 E-Tiket: hanya tampil jika pesanan sudah lunas. Unduh PDF lewat dialog cetak browser. */
export default function ETiket() {
    const { kode = '' } = useParams();
    useJudul(`E-Tiket ${kode}`);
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

    return (
        <main id="konten" className="page page-narrow">
            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                </section>
            ) : !p ? (
                <Memuat teks="Menyiapkan e-tiket..." />
            ) : !p.tiket_tersedia ? (
                <section className="card">
                    <Alert jenis="warning" ikon="hourglass">
                        E-tiket belum tersedia. Status pesanan saat ini: {p.status_label}.
                    </Alert>
                    <Link className="btn btn-primary btn-block mt-1" to={`/pesanan/${p.kode_booking}`}>
                        Lihat Status Pesanan
                    </Link>
                </section>
            ) : (
                <>
                    <Tiket p={p} />
                    <div className="ticket-actions no-print">
                        <button type="button" className="btn btn-primary btn-lg" onClick={() => cetakTiket(p.kode_booking)}>
                            <Ikon nama="download" />
                            Unduh E-Tiket (PDF)
                        </button>
                        <Link className="btn btn-soft btn-lg" to="/">
                            <Ikon nama="home" />
                            Kembali ke Beranda
                        </Link>
                    </div>
                    <section className="card no-print">
                        <h2 className="card-subtitle">
                            <Ikon nama="info" />
                            Penting sebelum berangkat
                        </h2>
                        <ul className="dot-list">
                            <li>Datang ke Pelabuhan Tengkayu paling lambat 30 menit sebelum keberangkatan.</li>
                            <li>Bawa KTP / identitas asli sesuai nama penumpang di e-tiket.</li>
                            <li>QR hanya bisa dipindai satu kali saat boarding. Jangan bagikan foto e-tiket ke orang lain.</li>
                            <li>E-tiket bisa dibuka lagi kapan saja lewat menu Pesanan Saya.</li>
                        </ul>
                    </section>
                </>
            )}
        </main>
    );
}
