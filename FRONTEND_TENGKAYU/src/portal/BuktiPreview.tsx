import type { Pembayaran } from '../lib/tipe';
import { Ikon } from '../components/Ikon';

/** Pratinjau file bukti (disimpan privat, hanya bisa dibuka staf yang login). */
export function BuktiPreview({ b }: { b: Pembayaran }) {
    const url = `/api/staf/bukti/${b.id}`;
    return (
        <div>
            <div className="bukti-preview">
                {b.mime === 'application/pdf' ? <iframe src={url} title={`Bukti ${b.nama_file}`} /> : <img src={url} alt={`Bukti pembayaran ${b.nama_file}`} />}
            </div>
            <p className="center-link">
                <a href={url} target="_blank" rel="noopener" className="btn-link">
                    <Ikon nama="external" />
                    Buka file asli ({b.nama_file})
                </a>
            </p>
        </div>
    );
}
