import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Baris, Gagal, Kosong, Memuat, Proses, useJudul } from '../components/Ui';
import { useToast } from '../konteks/Toast';
import { api, ApiError, pesanError } from '../lib/api';
import { jam, penumpangTeks, rupiah, tanggalPendek, ukuranFile, waktuLengkap, waktuSingkat } from '../lib/format';
import type { Pesanan, PesananRingkas } from '../lib/tipe';
import { BuktiPreview } from './BuktiPreview';
import { JudulPortal } from './PortalLayout';

const ALASAN = ['Nominal transfer tidak sesuai total', 'Bukti buram / tidak terbaca', 'Rekening tujuan tidak sesuai', 'Bukti bukan untuk pesanan ini'];

/** Verifikasi pembayaran (admin): bukti transfer online & bukti setoran Agen Mitra. */
export default function Verifikasi() {
    useJudul('Verifikasi Pembayaran');
    const toast = useToast();
    const [param, setParam] = useSearchParams();
    const [kanal, setKanal] = useState<'online' | 'agen'>((param.get('kanal') as 'agen') === 'agen' ? 'agen' : 'online');
    const [antre, setAntre] = useState<PesananRingkas[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [pilih, setPilih] = useState<number | null>(Number(param.get('id')) || null);
    const [detail, setDetail] = useState<Pesanan | null>(null);
    const [errDetail, setErrDetail] = useState('');
    const [alasan, setAlasan] = useState('');
    const [errAlasan, setErrAlasan] = useState('');
    const [proses, setProses] = useState<'' | 'setujui' | 'tolak'>('');

    const muatAntre = useCallback(async () => {
        setGagal('');
        try {
            const d = await api<PesananRingkas[]>(`/staf/pesanan?status=menunggu_verifikasi&kanal=${kanal}`);
            setAntre([...d].reverse()); // yang paling lama menunggu di atas
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [kanal]);
    useEffect(() => {
        setAntre(null);
        void muatAntre();
    }, [muatAntre]);

    useEffect(() => {
        if (antre && (!pilih || !antre.some((p) => p.id === pilih))) setPilih(antre[0]?.id ?? null);
    }, [antre, pilih]);

    useEffect(() => {
        setDetail(null);
        setErrDetail('');
        setAlasan('');
        setErrAlasan('');
        if (!pilih) return;
        api<Pesanan>(`/staf/pesanan/${pilih}`)
            .then(setDetail)
            .catch((e) => setErrDetail(pesanError(e)));
    }, [pilih]);

    const pilihItem = (id: number) => {
        setPilih(id);
        setParam({ kanal, id: String(id) }, { replace: true });
    };

    const putuskan = async (aksi: 'setujui' | 'tolak') => {
        if (!detail) return;
        if (aksi === 'tolak' && alasan.trim().length < 5) {
            setErrAlasan('Tuliskan alasan penolakan (min. 5 karakter) agar pemesan tahu apa yang harus diperbaiki.');
            document.getElementById('alasan')?.focus();
            return;
        }
        setProses(aksi);
        try {
            await api(`/staf/pesanan/${detail.id}/verifikasi`, { json: { aksi, alasan: aksi === 'tolak' ? alasan.trim() : null } });
            toast(aksi === 'setujui' ? `${detail.kode_booking} disetujui. E-tiket dikirim ke pemesan.` : `${detail.kode_booking} ditolak. Pemesan diberi tahu lewat email.`, aksi === 'setujui' ? 'success' : 'info');
            const sisa = (antre ?? []).filter((p) => p.id !== detail.id);
            setAntre(sisa);
            setPilih(sisa[0]?.id ?? null);
            setParam({ kanal }, { replace: true });
        } catch (e) {
            if (e instanceof ApiError && e.errors.alasan) setErrAlasan(e.errors.alasan);
            else toast(pesanError(e), 'danger');
        } finally {
            setProses('');
        }
    };

    const bukti = detail?.riwayat_pembayaran?.at(-1) ?? detail?.pembayaran ?? null;
    const tanpaPilihan = antre && !antre.length;

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Verifikasi Pembayaran" sub="Periksa bukti, lalu setujui (e-tiket terbit) atau tolak dengan alasan.">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => void muatAntre()}>
                    <Ikon nama="refresh" />
                    Muat Ulang
                </button>
            </JudulPortal>

            <div className="tabs" role="group" aria-label="Jenis verifikasi">
                <button
                    type="button"
                    className={`btn btn-sm ${kanal === 'online' ? 'btn-primary' : 'btn-outline'}`}
                    aria-pressed={kanal === 'online'}
                    onClick={() => {
                        setKanal('online');
                        setPilih(null);
                        setParam({ kanal: 'online' }, { replace: true });
                    }}
                >
                    <Ikon nama="credit-card" />
                    Transfer Online
                </button>
                <button
                    type="button"
                    className={`btn btn-sm ${kanal === 'agen' ? 'btn-primary' : 'btn-outline'}`}
                    aria-pressed={kanal === 'agen'}
                    onClick={() => {
                        setKanal('agen');
                        setPilih(null);
                        setParam({ kanal: 'agen' }, { replace: true });
                    }}
                >
                    <Ikon nama="banknote" />
                    Setoran Agen Mitra
                </button>
            </div>

            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muatAntre()} />
                </section>
            ) : !antre ? (
                <Memuat teks="Memuat antrean..." />
            ) : tanpaPilihan ? (
                <section className="card">
                    <Kosong pesan={kanal === 'online' ? 'Tidak ada bukti transfer yang menunggu verifikasi.' : 'Tidak ada setoran agen yang menunggu konfirmasi.'} ikon="circle-check" />
                </section>
            ) : (
                <div className="verif-layout">
                    <section className="card" aria-labelledby="judul-antre">
                        <h2 id="judul-antre" className="card-subtitle">
                            <Ikon nama="hourglass" />
                            Antrean ({antre.length})
                        </h2>
                        <div className="queue">
                            {antre.map((p) => (
                                <button key={p.id} type="button" aria-pressed={p.id === pilih} onClick={() => pilihItem(p.id)}>
                                    <strong>{p.kode_booking}</strong>
                                    <span>
                                        {p.nama_pemesan} · {rupiah(p.total_harga)}
                                    </span>
                                    <small>
                                        {p.kapal} · {tanggalPendek(p.tanggal)} {jam(p.berangkat)}
                                    </small>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="card" aria-live="polite">
                        {errDetail ? (
                            <Gagal pesan={errDetail} />
                        ) : !detail ? (
                            <Memuat teks="Memuat detail..." />
                        ) : (
                            <div className="verif-grid">
                                <div>
                                    <h2 className="card-subtitle">
                                        <Ikon nama="file-text" />
                                        Bukti {detail.kanal === 'agen' ? 'Setoran' : 'Pembayaran'}
                                    </h2>
                                    {bukti ? <BuktiPreview b={bukti} /> : <Kosong pesan="Belum ada file bukti." />}
                                </div>
                                <div>
                                    <h2 className="card-subtitle">
                                        <Ikon nama="ticket" />
                                        {detail.kode_booking}
                                    </h2>
                                    {detail.status !== 'menunggu_verifikasi' && (
                                        <Alert jenis="info" className="mb-1">
                                            Status pesanan ini: {detail.status_label}. Tidak ada yang perlu diverifikasi.
                                        </Alert>
                                    )}
                                    <dl className="kv">
                                        <Baris label="Pemesan">{detail.nama_pemesan}</Baris>
                                        <Baris label="Email">{detail.email ?? '-'}</Baris>
                                        {detail.kanal === 'agen' && <Baris label="Dibuat oleh">{detail.dibuat_oleh ?? '-'}</Baris>}
                                        <Baris label="Kapal">{detail.kapal}</Baris>
                                        <Baris label="Keberangkatan">
                                            {tanggalPendek(detail.tanggal)} · {jam(detail.berangkat)} WITA
                                        </Baris>
                                        <Baris label="Penumpang">{penumpangTeks(detail.jumlah_penumpang, detail.jumlah_bayi)}</Baris>
                                        <Baris label="Metode">
                                            {bukti?.metode === 'qris' ? 'QRIS' : bukti?.metode === 'setoran_agen' ? 'Setoran agen' : 'Transfer bank'}
                                        </Baris>
                                        <Baris label="Diunggah">
                                            {waktuLengkap(bukti?.diunggah_pada)} {bukti ? `· ${ukuranFile(bukti.ukuran_file)}` : ''}
                                        </Baris>
                                        <Baris label="Total Harus Dibayar" kelas="accent">
                                            {rupiah(detail.total_harga)}
                                        </Baris>
                                    </dl>
                                    <h3 className="card-subtitle mt-1">Periksa sebelum menyetujui</h3>
                                    <ul className="checklist">
                                        <li>
                                            <Ikon nama="check" />
                                            Nominal sama persis dengan {rupiah(detail.total_harga)}
                                        </li>
                                        <li>
                                            <Ikon nama="check" />
                                            Rekening / merchant tujuan benar
                                        </li>
                                        <li>
                                            <Ikon nama="check" />
                                            Tanggal transaksi setelah pesanan dibuat ({waktuSingkat(detail.dibuat_pada)})
                                        </li>
                                    </ul>
                                    {detail.status === 'menunggu_verifikasi' && (
                                        <>
                                            <div className="field mt-1">
                                                <label htmlFor="alasan">Alasan penolakan (wajib jika ditolak)</label>
                                                <div className="chips" style={{ marginBottom: '.5rem' }}>
                                                    {ALASAN.map((a) => (
                                                        <button key={a} type="button" className="chip" aria-pressed={alasan === a} onClick={() => setAlasan(a)}>
                                                            {a}
                                                        </button>
                                                    ))}
                                                </div>
                                                <textarea
                                                    id="alasan"
                                                    className="input"
                                                    rows={2}
                                                    maxLength={200}
                                                    value={alasan}
                                                    onChange={(e) => setAlasan(e.target.value)}
                                                    aria-invalid={!!errAlasan}
                                                    aria-describedby="err-alasan"
                                                />
                                                <small id="err-alasan" className="field-error">
                                                    {errAlasan}
                                                </small>
                                            </div>
                                            <div className="aksi-row dua">
                                                <button type="button" className="btn btn-danger btn-block" disabled={!!proses} onClick={() => void putuskan('tolak')}>
                                                    <Proses sedang={proses === 'tolak'}>
                                                        <Ikon nama="circle-x" />
                                                        Tolak
                                                    </Proses>
                                                </button>
                                                <button type="button" className="btn btn-success btn-block" disabled={!!proses} onClick={() => void putuskan('setujui')}>
                                                    <Proses sedang={proses === 'setujui'}>
                                                        <Ikon nama="circle-check" />
                                                        Setujui
                                                    </Proses>
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            )}
        </main>
    );
}
