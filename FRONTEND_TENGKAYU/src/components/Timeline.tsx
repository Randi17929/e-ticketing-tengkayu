import type { Pesanan } from '../lib/tipe';
import { waktuSingkat } from '../lib/format';
import { Ikon } from './Ikon';

type Status = 'done' | 'current' | 'failed' | 'pending';

function Langkah({ status, judul, waktu }: { status: Status; judul: string; waktu?: string }) {
    const ikon = { done: 'check', current: 'hourglass', failed: 'x', pending: '' }[status];
    return (
        <li className={status}>
            <span className="dot" aria-hidden="true">
                {ikon && <Ikon nama={ikon} />}
            </span>
            <strong>{judul}</strong>
            <small>{waktu || (status === 'current' ? 'Sedang diproses' : '—')}</small>
            <span className="sr-only">{{ done: ' (selesai)', current: ' (sedang berlangsung)', failed: ' (gagal)', pending: ' (belum)' }[status]}</span>
        </li>
    );
}

/** Tahapan pesanan: dibuat → bukti diunggah → diverifikasi. */
export function Timeline({ p }: { p: Pesanan }) {
    const t = p.timeline;
    const s = p.status;
    const agen = p.kanal === 'agen';
    const judulUnggah = agen ? 'Bukti setoran diunggah' : 'Bukti transfer diunggah';

    let langkah2 = <Langkah status="done" judul={judulUnggah} waktu={waktuSingkat(t.diunggah)} />;
    if (s === 'menunggu_pembayaran') langkah2 = <Langkah status="current" judul={judulUnggah} waktu="Menunggu pembayaran" />;
    else if (s === 'ditolak') langkah2 = <Langkah status="failed" judul="Bukti ditolak" waktu="Silakan unggah ulang" />;
    else if (s === 'kedaluwarsa' && !t.diunggah) langkah2 = <Langkah status="failed" judul="Tidak dibayar" waktu="Lewat batas waktu" />;
    else if (s === 'dibatalkan' && !t.diunggah) langkah2 = <Langkah status="failed" judul="Dibatalkan" waktu="" />;

    let langkah3 = <Langkah status="pending" judul="Pembayaran diverifikasi" />;
    if (s === 'lunas') langkah3 = <Langkah status="done" judul="Pembayaran diverifikasi" waktu={waktuSingkat(t.diverifikasi)} />;
    else if (s === 'menunggu_verifikasi') langkah3 = <Langkah status="current" judul="Pembayaran diverifikasi" waktu="Sedang diperiksa admin" />;
    else if (s === 'dibatalkan' && t.diverifikasi) langkah3 = <Langkah status="failed" judul="Pesanan dibatalkan" waktu="" />;

    return (
        <ol className="timeline" aria-label="Tahapan pesanan">
            <Langkah status="done" judul="Pesanan dibuat" waktu={waktuSingkat(t.dibuat)} />
            {langkah2}
            {langkah3}
        </ol>
    );
}
