import { useEffect, useRef, useState } from 'react';
import { useToast } from '../konteks/Toast';
import { rupiah } from '../lib/format';
import { salinKeClipboard } from '../lib/pembayaran';
import type { Info } from '../lib/tipe';
import { Ikon } from './Ikon';

/** Kotak detail Virtual Account / Nomor Rekening beserta tombol salin nomor & nominal. */
export function KotakRekening({ rekening, total, kelas = '' }: { rekening: Info['rekening']; total: number; kelas?: string }) {
    const toast = useToast();
    const [tersalin, setTersalin] = useState<'' | 'nomor' | 'nominal'>('');
    const timer = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) window.clearTimeout(timer.current);
        };
    }, []);

    const salin = async (jenis: 'nomor' | 'nominal', nilai: string, labelToast: string) => {
        const ok = await salinKeClipboard(nilai);
        if (!ok) {
            toast('Gagal menyalin otomatis. Silakan salin secara manual.', 'danger');
            return;
        }
        setTersalin(jenis);
        toast(labelToast);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setTersalin(''), 2000);
    };

    const nomorBersih = rekening.nomor.replace(/\s+/g, '');

    return (
        <div className={`va-box ${kelas}`.trim()}>
            <div className="va-row">
                <div>
                    <small>
                        {rekening.bank} · a.n. {rekening.atas_nama}
                    </small>
                    <strong className="va-number">{rekening.nomor}</strong>
                </div>
                <button
                    type="button"
                    className={`btn btn-sm ${tersalin === 'nomor' ? 'btn-success' : 'btn-outline'}`}
                    onClick={() => void salin('nomor', nomorBersih, `Nomor rekening disalin (${nomorBersih}).`)}
                    aria-label={`Salin nomor rekening ${rekening.nomor}`}
                >
                    <Ikon nama={tersalin === 'nomor' ? 'check' : 'copy'} />
                    {tersalin === 'nomor' ? 'Tersalin' : 'Salin Nomor'}
                </button>
            </div>
            <div className="va-row va-row-sep">
                <div>
                    <small>Nominal Transfer</small>
                    <strong>{rupiah(total)}</strong>
                </div>
                <button
                    type="button"
                    className={`btn btn-sm ${tersalin === 'nominal' ? 'btn-success' : 'btn-outline'}`}
                    onClick={() => void salin('nominal', String(total), `Nominal pembayaran disalin (${total}).`)}
                    aria-label={`Salin nominal ${rupiah(total)}`}
                >
                    <Ikon nama={tersalin === 'nominal' ? 'check' : 'copy'} />
                    {tersalin === 'nominal' ? 'Tersalin' : 'Salin Nominal'}
                </button>
            </div>
        </div>
    );
}
