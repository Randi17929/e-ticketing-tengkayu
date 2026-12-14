import type { Pesanan } from '../lib/tipe';
import { jam, penumpangTeks, rupiah, tanggalPanjang } from '../lib/format';
import { Ikon } from './Ikon';
import { Baris } from './Ui';

/** Kartu ringkas rincian pesanan (sisi kanan halaman Pembayaran). */
export function RincianPesanan({ p }: { p: Pesanan }) {
    return (
        <>
            <div className="summary-ship">
                <Ikon nama="ship" />
                {p.kapal}
            </div>
            <dl className="kv">
                <Baris label="Rute">Tarakan → {p.tujuan_label}</Baris>
                <Baris label="Tanggal">{tanggalPanjang(p.tanggal)}</Baris>
                <Baris label="Berangkat">{jam(p.berangkat)} WITA</Baris>
                <Baris label="Dermaga">{p.dermaga}</Baris>
                <Baris label="Penumpang">{penumpangTeks(p.jumlah_penumpang, p.jumlah_bayi)}</Baris>
                <Baris label="Kursi">{p.penumpang.map((x) => x.kursi).join(', ')}</Baris>
                <Baris label="Tarif">
                    {rupiah(p.harga_satuan)} × {p.jumlah_penumpang}
                </Baris>
            </dl>
            <div className="summary-total">
                <span>Total</span>
                <strong>{rupiah(p.total_harga)}</strong>
            </div>
        </>
    );
}

export function KotakKode({ p }: { p: Pesanan }) {
    return (
        <div className="booking-code">
            <div>
                <small>Kode Booking</small>
                <span className="kode">{p.kode_booking}</span>
            </div>
            <div className="total">
                <small>Total Pembayaran</small>
                <strong>{rupiah(p.total_harga)}</strong>
            </div>
        </div>
    );
}
