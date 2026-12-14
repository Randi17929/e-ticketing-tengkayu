import { useCallback, useEffect, useState } from 'react';
import { Ikon } from '../components/Ikon';
import { Alert, Gagal, Kosong, Memuat, Modal, Proses, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { useToast } from '../konteks/Toast';
import { api, ApiError, pesanError } from '../lib/api';
import { hariIni, jam, tanggalPanjang } from '../lib/format';
import type { JadwalStaf, Opsi } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

const ALASAN = ['Cuaca buruk / gelombang tinggi', 'Kerusakan mesin', 'Air surut', 'Kapal sedang perawatan'];

/** Status keberangkatan per tanggal (Agen Mitra untuk kapalnya, admin untuk semua). */
export default function Keberangkatan() {
    useJudul('Status Keberangkatan');
    const { pengguna } = useSesi();
    const toast = useToast();
    const hari = hariIni();
    const [tanggal, setTanggal] = useState(hari);
    const [tujuan, setTujuan] = useState('');
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const [daftar, setDaftar] = useState<JadwalStaf[] | null>(null);
    const [gagal, setGagal] = useState('');
    const [ubah, setUbah] = useState<{ j: JadwalStaf; status: 'ditunda' | 'dibatalkan' } | null>(null);
    const [pulihkan, setPulihkan] = useState<JadwalStaf | null>(null);

    useEffect(() => {
        api<Opsi>('/staf/opsi')
            .then(setOpsi)
            .catch(() => undefined);
    }, []);

    const muat = useCallback(async () => {
        setGagal('');
        setDaftar(null);
        const q = new URLSearchParams({ tanggal });
        if (tujuan) q.set('pelabuhan_id', tujuan);
        try {
            setDaftar((await api<{ jadwal: JadwalStaf[] }>(`/staf/keberangkatan?${q}`)).jadwal);
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [tanggal, tujuan]);
    useEffect(() => {
        void muat();
    }, [muat]);

    const lencana = (j: JadwalStaf) => {
        if (j.keberangkatan?.status === 'dibatalkan') return <span className="badge badge-danger">Dibatalkan</span>;
        if (j.keberangkatan?.status === 'ditunda') return <span className="badge badge-warning">Ditunda → {jam(j.keberangkatan.jam_baru)}</span>;
        return <span className="badge badge-success">Sesuai jadwal</span>;
    };

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal
                judul="Status Keberangkatan"
                sub={
                    pengguna!.peran === 'agen'
                        ? 'Tandai kapal Anda Ditunda atau Dibatalkan (mis. cuaca). Penumpang terdampak otomatis diberi tahu lewat email.'
                        : 'Ubah atau pulihkan status keberangkatan. Penumpang terdampak otomatis diberi tahu lewat email.'
                }
            />
            <section className="card">
                <div className="toolbar">
                    <div className="field">
                        <label htmlFor="k-tanggal">Tanggal</label>
                        <input id="k-tanggal" type="date" className="input" min={hari} value={tanggal} onChange={(e) => setTanggal(e.target.value || hari)} />
                    </div>
                    <div className="field">
                        <label htmlFor="k-tujuan">Tujuan</label>
                        <select id="k-tujuan" className="input" value={tujuan} onChange={(e) => setTujuan(e.target.value)}>
                            <option value="">Semua tujuan</option>
                            {opsi?.pelabuhan.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button type="button" className="btn btn-outline" onClick={() => void muat()}>
                        <Ikon nama="refresh" />
                        Muat Ulang
                    </button>
                </div>
                <p className="list-info">{tanggalPanjang(tanggal)}</p>

                {gagal ? (
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                ) : !daftar ? (
                    <Memuat />
                ) : !daftar.length ? (
                    <Kosong pesan="Tidak ada jadwal untuk pilihan ini." />
                ) : (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th scope="col">Jam</th>
                                    <th scope="col">Kapal</th>
                                    <th scope="col">Tujuan</th>
                                    <th scope="col" className="num">
                                        Pesanan
                                    </th>
                                    <th scope="col">Status</th>
                                    <th scope="col" className="text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {daftar.map((j) => (
                                    <tr key={j.id}>
                                        <td>
                                            <strong>{jam(j.berangkat)}</strong>
                                        </td>
                                        <td>
                                            {j.nama}
                                            <br />
                                            <small className="muted">
                                                {j.dermaga} · sisa {j.sisa_kursi}/{j.kapasitas}
                                            </small>
                                        </td>
                                        <td>{j.tujuan_label}</td>
                                        <td className="num">{j.jumlah_pesanan}</td>
                                        <td>
                                            {lencana(j)}
                                            {j.keberangkatan?.alasan && (
                                                <>
                                                    <br />
                                                    <small className="muted">{j.keberangkatan.alasan}</small>
                                                </>
                                            )}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                {j.keberangkatan ? (
                                                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setPulihkan(j)}>
                                                        <Ikon nama="refresh" />
                                                        Kembalikan Normal
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setUbah({ j, status: 'ditunda' })}>
                                                            <Ikon nama="clock" />
                                                            Tunda
                                                        </button>
                                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setUbah({ j, status: 'dibatalkan' })}>
                                                            <Ikon nama="circle-x" />
                                                            Batalkan
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {ubah && (
                <ModalStatus
                    j={ubah.j}
                    status={ubah.status}
                    tanggal={tanggal}
                    onTutup={() => setUbah(null)}
                    onSelesai={(n) => {
                        toast(`Status disimpan. ${n} pesanan terdampak diberi tahu lewat email.`);
                        void muat();
                    }}
                />
            )}
            {pulihkan && (
                <Modal
                    judul="Kembalikan ke Jadwal Normal?"
                    ikon="refresh"
                    onTutup={() => setPulihkan(null)}
                    aksi={
                        <>
                            <button type="button" className="btn btn-outline" onClick={() => setPulihkan(null)}>
                                Batal
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={async () => {
                                    try {
                                        const r = await api<{ pesanan_terdampak: number }>(`/staf/keberangkatan/${pulihkan.keberangkatan!.id}`, { method: 'DELETE' });
                                        toast(`Kembali normal. ${r.pesanan_terdampak} pesanan diberi tahu.`);
                                        setPulihkan(null);
                                        void muat();
                                    } catch (e) {
                                        toast(pesanError(e), 'danger');
                                    }
                                }}
                            >
                                Ya, Kembalikan
                            </button>
                        </>
                    }
                >
                    <p>
                        {pulihkan.nama} {tanggalPanjang(tanggal)} kembali berangkat pukul <strong>{jam(pulihkan.berangkat)} WITA</strong>. Penumpang terdampak akan menerima
                        email.
                    </p>
                </Modal>
            )}
        </main>
    );
}

function ModalStatus({
    j,
    status,
    tanggal,
    onTutup,
    onSelesai,
}: {
    j: JadwalStaf;
    status: 'ditunda' | 'dibatalkan';
    tanggal: string;
    onTutup: () => void;
    onSelesai: (terdampak: number) => void;
}) {
    const [jamBaru, setJamBaru] = useState('');
    const [alasan, setAlasan] = useState(ALASAN[0]);
    const [error, setError] = useState<Record<string, string>>({});
    const [proses, setProses] = useState(false);
    const batal = status === 'dibatalkan';

    const simpan = async () => {
        const e: Record<string, string> = {};
        if (!batal && !jamBaru) e.jam_baru = 'Isi jam keberangkatan yang baru.';
        else if (!batal && jamBaru <= j.berangkat) e.jam_baru = `Jam baru harus setelah ${j.berangkat}.`;
        if (alasan.trim().length < 5) e.alasan = 'Alasan minimal 5 karakter.';
        setError(e);
        if (Object.keys(e).length) return;
        setProses(true);
        try {
            const r = await api<{ pesanan_terdampak: number }>('/staf/keberangkatan', {
                json: { jadwal_id: j.id, tanggal, status, jam_baru: batal ? null : jamBaru, alasan: alasan.trim() },
            });
            onSelesai(r.pesanan_terdampak);
            onTutup();
        } catch (er) {
            setProses(false);
            if (er instanceof ApiError && Object.keys(er.errors).length) setError(er.errors);
            else setError({ umum: pesanError(er) });
        }
    };

    return (
        <Modal
            judul={batal ? 'Batalkan Keberangkatan' : 'Tunda Keberangkatan'}
            ikon={batal ? 'circle-x' : 'clock'}
            onTutup={onTutup}
            aksi={
                <>
                    <button type="button" className="btn btn-outline" onClick={onTutup}>
                        Kembali
                    </button>
                    <button type="button" className={`btn ${batal ? 'btn-danger' : 'btn-primary'}`} disabled={proses} onClick={() => void simpan()}>
                        <Proses sedang={proses}>{batal ? 'Batalkan Keberangkatan' : 'Simpan Penundaan'}</Proses>
                    </button>
                </>
            }
        >
            <p className="mb-1">
                <strong>{j.nama}</strong> → {j.tujuan_label}, {tanggalPanjang(tanggal)} pukul {jam(j.berangkat)}. {j.jumlah_pesanan} pesanan aktif akan menerima email.
            </p>
            {batal && (
                <Alert jenis="warning" className="mb-1">
                    Pemesanan baru untuk keberangkatan ini akan ditutup. Admin dapat memindahkan tiket penumpang ke jadwal lain tanpa biaya atau mencatat refund.
                </Alert>
            )}
            {error.umum && (
                <Alert jenis="danger" className="mb-1">
                    {error.umum}
                </Alert>
            )}
            {!batal && (
                <div className="field">
                    <label htmlFor="jam-baru">Jam berangkat baru (WITA)</label>
                    <input id="jam-baru" type="time" className="input" value={jamBaru} onChange={(e) => setJamBaru(e.target.value)} aria-invalid={!!error.jam_baru} />
                    <small className="field-error">{error.jam_baru}</small>
                </div>
            )}
            <div className="field">
                <label htmlFor="alasan-k">Alasan</label>
                <div className="chips" style={{ marginBottom: '.5rem' }}>
                    {ALASAN.map((a) => (
                        <button key={a} type="button" className="chip" aria-pressed={alasan === a} onClick={() => setAlasan(a)}>
                            {a}
                        </button>
                    ))}
                </div>
                <textarea id="alasan-k" className="input" rows={2} maxLength={200} value={alasan} onChange={(e) => setAlasan(e.target.value)} aria-invalid={!!error.alasan} />
                <small className="field-error">{error.alasan}</small>
            </div>
        </Modal>
    );
}
