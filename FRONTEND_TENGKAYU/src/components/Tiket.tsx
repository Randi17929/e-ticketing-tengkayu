import type { Pesanan } from '../lib/tipe';
import { jam, tanggalPanjang } from '../lib/format';
import { Ikon } from './Ikon';
import { QrSvg } from './QrSvg';

/** Tampilan e-tiket (08). Dipakai penumpang dan dicetak oleh Agen Mitra. */
export function Tiket({ p }: { p: Pesanan }) {
    const info = (label: string, nilai: string) => (
        <div>
            <small>{label}</small>
            <strong>{nilai}</strong>
        </div>
    );
    return (
        <article className="ticket" aria-label={`E-tiket ${p.kode_booking}`}>
            <header className="ticket-head">
                <h1>
                    <Ikon nama="ship" />
                    E-TIKET SPEEDBOAT
                </h1>
                <div className="kode">
                    <small>Kode Booking</small>
                    <strong>{p.kode_booking}</strong>
                </div>
            </header>
            <div className="ticket-body">
                <div className="ticket-main">
                    <div className="ticket-route">
                        <div>
                            <strong>{jam(p.berangkat)}</strong>
                            <span>{p.asal}</span>
                        </div>
                        <div className="ticket-line" aria-hidden="true">
                            <Ikon nama="ship" />
                        </div>
                        <div className="end">
                            <strong>{jam(p.tiba)}</strong>
                            <span>{p.tujuan_label}</span>
                        </div>
                    </div>
                    {p.keberangkatan?.status === 'ditunda' && (
                        <p className="ticket-note" style={{ color: 'var(--warning-text)' }}>
                            Jadwal ditunda dari {jam(p.berangkat_jadwal)} menjadi {jam(p.berangkat)} WITA
                            {p.keberangkatan.alasan ? ` (${p.keberangkatan.alasan})` : ''}.
                        </p>
                    )}
                    <div className="ticket-grid">
                        {info('Kapal', p.kapal)}
                        {info('Tanggal', tanggalPanjang(p.tanggal))}
                        {info('Dermaga', p.dermaga)}
                        {info('No. Kursi', p.penumpang.map((x) => x.kursi).join(', '))}
                    </div>
                    <div className="ticket-passengers">
                        <small className="muted">Penumpang</small>
                        <ol>
                            {p.penumpang.map((x, i) => (
                                <li key={x.id}>
                                    {i + 1}. {x.nama} <span className="muted">· Kursi {x.kursi}</span>
                                </li>
                            ))}
                            {p.jumlah_bayi > 0 && (
                                <li className="muted" style={{ fontWeight: 400, fontSize: '.85rem' }}>
                                    + {p.jumlah_bayi} bayi (di bawah 2 tahun, dipangku)
                                </li>
                            )}
                        </ol>
                    </div>
                    <p className="ticket-note">Termasuk asuransi Jasa Raharja{p.kanal === 'agen' && p.agen ? ` · Agen: ${p.agen.nama}` : ''}</p>
                </div>
                <div className="ticket-side">
                    <div className="qr-box">{p.qr_token && <QrSvg teks={p.qr_token} label={`QR code e-tiket ${p.kode_booking}`} />}</div>
                    <p>
                        Tunjukkan QR ini
                        <br />
                        saat boarding
                    </p>
                    <span className="badge badge-success">Lunas</span>
                </div>
            </div>
        </article>
    );
}

/** Buka dialog cetak; judul halaman menjadi nama file bawaan saat "Simpan sebagai PDF". */
export function cetakTiket(kode: string) {
    const asli = document.title;
    document.title = `E-Tiket ${kode}`;
    window.print();
    document.title = asli;
}
