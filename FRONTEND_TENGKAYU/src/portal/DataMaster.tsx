import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Alert, Gagal, Memuat, Modal, Proses, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { useToast } from '../konteks/Toast';
import { api, ApiError, pesanError } from '../lib/api';
import { durasiSingkat, jam, rupiah, waktuSingkat } from '../lib/format';
import { LABEL_PERAN, type AkunStaf, type ArmadaMaster, type JadwalMaster, type Opsi, type Tujuan } from '../lib/tipe';
import { JudulPortal } from './PortalLayout';

const TAB = [
    ['jadwal', 'clock', 'Jadwal Rutin'],
    ['armada', 'ship', 'Armada & Kapasitas'],
    ['tujuan', 'map-pin', 'Tujuan & Tarif'],
    ['akun', 'users', 'Akun Staf'],
] as const;
type Tab = (typeof TAB)[number][0];

const SUMBER: Record<ArmadaMaster['sumber_kapasitas'], [string, string]> = {
    resmi_2024: ['Data 2024', 'badge-success'],
    nama_mirip: ['Nama mirip 2024', 'badge-info'],
    perkiraan: ['Perkiraan (median rute)', 'badge-warning'],
    manual: ['Diubah admin', 'badge-muted'],
};
const DERMAGA = ['Dermaga 1', 'Dermaga 2', 'Dermaga 3', 'Dermaga 4'];

/** Data master (admin): jadwal rutin, armada, tujuan & tarif, akun staf. */
export default function DataMaster() {
    useJudul('Data Master');
    const [param, setParam] = useSearchParams();
    const tab = (TAB.find((t) => t[0] === param.get('tab'))?.[0] ?? 'jadwal') as Tab;
    const [opsi, setOpsi] = useState<Opsi | null>(null);
    const muatOpsi = useCallback(() => {
        api<Opsi>('/staf/opsi')
            .then(setOpsi)
            .catch(() => undefined);
    }, []);
    useEffect(muatOpsi, [muatOpsi]);

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul="Data Master" sub="Perubahan berlaku langsung untuk pemesanan online dan agen." />
            <div className="tabs" role="tablist" aria-label="Jenis data">
                {TAB.map(([k, ikon, label]) => (
                    <button
                        key={k}
                        type="button"
                        role="tab"
                        aria-selected={tab === k}
                        className={`btn btn-sm ${tab === k ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setParam({ tab: k }, { replace: true })}
                    >
                        <Ikon nama={ikon} />
                        {label}
                    </button>
                ))}
            </div>
            <section className="card" role="tabpanel">
                {tab === 'jadwal' && <TabJadwal opsi={opsi} />}
                {tab === 'armada' && <TabArmada opsi={opsi} onUbah={muatOpsi} />}
                {tab === 'tujuan' && <TabTujuan onUbah={muatOpsi} />}
                {tab === 'akun' && <TabAkun onUbah={muatOpsi} />}
            </section>
        </main>
    );
}

/* ---------------- util ---------------- */

function useDaftar<T>(url: string) {
    const [data, setData] = useState<T[] | null>(null);
    const [gagal, setGagal] = useState('');
    const muat = useCallback(async () => {
        setGagal('');
        try {
            setData(await api<T[]>(url));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, [url]);
    useEffect(() => {
        setData(null);
        void muat();
    }, [muat]);
    return { data, gagal, muat };
}

function ModalForm({
    judul,
    onTutup,
    onSimpan,
    children,
}: {
    judul: string;
    onTutup: () => void;
    onSimpan: () => Promise<void>;
    children: (error: Record<string, string>) => ReactNode;
}) {
    const [error, setError] = useState<Record<string, string>>({});
    const [proses, setProses] = useState(false);
    const simpan = async () => {
        setProses(true);
        setError({});
        try {
            await onSimpan();
            onTutup();
        } catch (e) {
            setProses(false);
            if (e instanceof ApiError && Object.keys(e.errors).length) setError(e.errors);
            else setError({ umum: pesanError(e) });
        }
    };
    return (
        <Modal
            judul={judul}
            ikon="pencil"
            onTutup={onTutup}
            aksi={
                <>
                    <button type="button" className="btn btn-outline" onClick={onTutup}>
                        Batal
                    </button>
                    <button type="button" className="btn btn-primary" disabled={proses} onClick={() => void simpan()}>
                        <Proses sedang={proses}>Simpan</Proses>
                    </button>
                </>
            }
        >
            {error.umum && (
                <Alert jenis="danger" className="mb-1">
                    {error.umum}
                </Alert>
            )}
            {children(error)}
        </Modal>
    );
}

function Kolom({ id, label, error, children, hint }: { id: string; label: string; error?: string; children: ReactNode; hint?: string }) {
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            {children}
            {error && <small className="field-error">{error}</small>}
            {hint && <small className="field-hint">{hint}</small>}
        </div>
    );
}

function Kepala({ judul, children }: { judul: string; children?: ReactNode }) {
    return (
        <div className="card-title-row mb-1">
            <h2 className="card-title" style={{ marginBottom: 0 }}>
                {judul}
            </h2>
            {children}
        </div>
    );
}

/* ---------------- Jadwal ---------------- */

type FormJadwal = { id?: number; armada_id: string; pelabuhan_id: string; berangkat: string; tiba: string; dermaga: string; aktif: boolean };

function TabJadwal({ opsi }: { opsi: Opsi | null }) {
    const toast = useToast();
    const [tujuan, setTujuan] = useState('');
    const { data, gagal, muat } = useDaftar<JadwalMaster>(`/staf/master/jadwal${tujuan ? `?pelabuhan_id=${tujuan}` : ''}`);
    const [form, setForm] = useState<FormJadwal | null>(null);

    const hapus = async (j: JadwalMaster) => {
        if (!window.confirm(`Hapus jadwal ${j.nama} ${j.berangkat} → ${j.tujuan_label}? Jadwal yang sudah punya pesanan hanya dinonaktifkan.`)) return;
        try {
            const r = await api<{ dinonaktifkan?: boolean }>(`/staf/master/jadwal/${j.id}`, { method: 'DELETE' });
            toast(r.dinonaktifkan ? 'Jadwal sudah punya pesanan, jadi dinonaktifkan (tidak dihapus).' : 'Jadwal dihapus.', 'info');
            void muat();
        } catch (e) {
            toast(pesanError(e), 'danger');
        }
    };

    return (
        <>
            <Kepala judul="Jadwal Rutin Harian">
                <select className="input" style={{ width: 'auto' }} aria-label="Filter tujuan" value={tujuan} onChange={(e) => setTujuan(e.target.value)}>
                    <option value="">Semua tujuan</option>
                    {opsi?.pelabuhan.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.label}
                        </option>
                    ))}
                </select>
                <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setForm({ armada_id: '', pelabuhan_id: tujuan, berangkat: '', tiba: '', dermaga: 'Dermaga 1', aktif: true })}
                >
                    <Ikon nama="plus" />
                    Tambah Jadwal
                </button>
            </Kepala>
            {gagal ? (
                <Gagal pesan={gagal} onUlang={() => void muat()} />
            ) : !data ? (
                <Memuat />
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th scope="col">Tujuan</th>
                                <th scope="col">Berangkat</th>
                                <th scope="col">Tiba</th>
                                <th scope="col">Kapal</th>
                                <th scope="col">Dermaga</th>
                                <th scope="col">Status</th>
                                <th scope="col" className="text-right">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((j) => (
                                <tr key={j.id} style={j.aktif ? undefined : { opacity: 0.6 }}>
                                    <td>{j.tujuan_label}</td>
                                    <td>
                                        <strong>{jam(j.berangkat)}</strong>
                                    </td>
                                    <td>
                                        {jam(j.tiba)} <small className="muted">({durasiSingkat(j.durasi_menit)})</small>
                                    </td>
                                    <td>
                                        {j.nama} <small className="muted">· {j.kapasitas} kursi</small>
                                    </td>
                                    <td>{j.dermaga}</td>
                                    <td>{j.aktif ? <span className="badge badge-success">Aktif</span> : <span className="badge badge-muted">Nonaktif</span>}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="btn btn-outline btn-sm"
                                                aria-label={`Ubah jadwal ${j.nama} ${j.berangkat}`}
                                                onClick={() =>
                                                    setForm({
                                                        id: j.id,
                                                        armada_id: String(j.armada_id),
                                                        pelabuhan_id: String(j.pelabuhan_id),
                                                        berangkat: j.berangkat,
                                                        tiba: j.tiba,
                                                        dermaga: j.dermaga,
                                                        aktif: j.aktif,
                                                    })
                                                }
                                            >
                                                <Ikon nama="pencil" />
                                            </button>
                                            <button type="button" className="btn btn-outline btn-sm" aria-label={`Hapus jadwal ${j.nama} ${j.berangkat}`} onClick={() => void hapus(j)}>
                                                <Ikon nama="trash" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {form && (
                <ModalForm
                    judul={form.id ? 'Ubah Jadwal' : 'Tambah Jadwal'}
                    onTutup={() => setForm(null)}
                    onSimpan={async () => {
                        const isi = { ...form, armada_id: Number(form.armada_id), pelabuhan_id: Number(form.pelabuhan_id) };
                        await api(`/staf/master/jadwal${form.id ? `/${form.id}` : ''}`, { method: form.id ? 'PUT' : 'POST', json: isi });
                        toast('Jadwal disimpan.');
                        void muat();
                    }}
                >
                    {(err) => (
                        <>
                            <Kolom id="j-tujuan" label="Tujuan" error={err.pelabuhan_id}>
                                <select id="j-tujuan" className="input" value={form.pelabuhan_id} onChange={(e) => setForm({ ...form, pelabuhan_id: e.target.value })}>
                                    <option value="">-- Pilih --</option>
                                    {opsi?.pelabuhan.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                            </Kolom>
                            <Kolom id="j-kapal" label="Kapal" error={err.armada_id}>
                                <select id="j-kapal" className="input" value={form.armada_id} onChange={(e) => setForm({ ...form, armada_id: e.target.value })}>
                                    <option value="">-- Pilih --</option>
                                    {opsi?.armada.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.nama} ({a.kapasitas} kursi)
                                        </option>
                                    ))}
                                </select>
                            </Kolom>
                            <div className="field-row">
                                <Kolom id="j-berangkat" label="Jam berangkat" error={err.berangkat}>
                                    <input id="j-berangkat" type="time" className="input" value={form.berangkat} onChange={(e) => setForm({ ...form, berangkat: e.target.value })} />
                                </Kolom>
                                <Kolom id="j-tiba" label="Jam tiba" error={err.tiba}>
                                    <input id="j-tiba" type="time" className="input" value={form.tiba} onChange={(e) => setForm({ ...form, tiba: e.target.value })} />
                                </Kolom>
                            </div>
                            <Kolom id="j-dermaga" label="Dermaga" error={err.dermaga}>
                                <select id="j-dermaga" className="input" value={form.dermaga} onChange={(e) => setForm({ ...form, dermaga: e.target.value })}>
                                    {DERMAGA.map((d) => (
                                        <option key={d}>{d}</option>
                                    ))}
                                </select>
                            </Kolom>
                            <label className="checkbox">
                                <input type="checkbox" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} />
                                <span>Jadwal aktif (tampil di pemesanan)</span>
                            </label>
                        </>
                    )}
                </ModalForm>
            )}
        </>
    );
}

/* ---------------- Armada ---------------- */

type FormArmada = { id?: number; nama: string; kapasitas: string; agen_id: string };

function TabArmada({ opsi, onUbah }: { opsi: Opsi | null; onUbah: () => void }) {
    const toast = useToast();
    const { data, gagal, muat } = useDaftar<ArmadaMaster>('/staf/master/armada');
    const [form, setForm] = useState<FormArmada | null>(null);
    return (
        <>
            <Kepala judul="Armada & Kapasitas Kursi">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setForm({ nama: '', kapasitas: '', agen_id: '' })}>
                    <Ikon nama="plus" />
                    Tambah Kapal
                </button>
            </Kepala>
            <Alert jenis="info" className="mb-1">
                Kapasitas awal diambil dari data jadwal 2024. Kapal yang tidak ada di data 2024 memakai perkiraan (median kapasitas rute) dan sebaiknya
                dicek ulang.
            </Alert>
            {gagal ? (
                <Gagal pesan={gagal} onUlang={() => void muat()} />
            ) : !data ? (
                <Memuat />
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th scope="col">Kapal</th>
                                <th scope="col" className="num">
                                    Kapasitas
                                </th>
                                <th scope="col">Sumber kapasitas</th>
                                <th scope="col">Agen Mitra</th>
                                <th scope="col" className="num">
                                    Jadwal aktif
                                </th>
                                <th scope="col" className="text-right">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((a) => (
                                <tr key={a.id}>
                                    <td>
                                        <strong>{a.nama}</strong>
                                    </td>
                                    <td className="num">{a.kapasitas}</td>
                                    <td>
                                        <span className={`badge ${SUMBER[a.sumber_kapasitas][1]}`}>{SUMBER[a.sumber_kapasitas][0]}</span>
                                    </td>
                                    <td>{a.agen ?? <span className="muted">-</span>}</td>
                                    <td className="num">{a.jumlah_jadwal}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="btn btn-outline btn-sm"
                                                aria-label={`Ubah ${a.nama}`}
                                                onClick={() => setForm({ id: a.id, nama: a.nama, kapasitas: String(a.kapasitas), agen_id: a.agen_id ? String(a.agen_id) : '' })}
                                            >
                                                <Ikon nama="pencil" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {form && (
                <ModalForm
                    judul={form.id ? 'Ubah Kapal' : 'Tambah Kapal'}
                    onTutup={() => setForm(null)}
                    onSimpan={async () => {
                        await api(`/staf/master/armada${form.id ? `/${form.id}` : ''}`, {
                            method: form.id ? 'PUT' : 'POST',
                            json: { nama: form.nama.trim(), kapasitas: Number(form.kapasitas), agen_id: form.agen_id ? Number(form.agen_id) : null },
                        });
                        toast('Data kapal disimpan.');
                        void muat();
                        onUbah();
                    }}
                >
                    {(err) => (
                        <>
                            <Kolom id="a-nama" label="Nama kapal" error={err.nama}>
                                <input id="a-nama" className="input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
                            </Kolom>
                            <Kolom id="a-kap" label="Kapasitas kursi" error={err.kapasitas} hint="Kursi yang sudah terpesan tetap aman; kapasitas baru berlaku untuk pemesanan berikutnya.">
                                <input id="a-kap" type="number" min={1} max={200} className="input" value={form.kapasitas} onChange={(e) => setForm({ ...form, kapasitas: e.target.value })} />
                            </Kolom>
                            <Kolom id="a-agen" label="Agen Mitra (narahubung)" error={err.agen_id}>
                                <select id="a-agen" className="input" value={form.agen_id} onChange={(e) => setForm({ ...form, agen_id: e.target.value })}>
                                    <option value="">- Tanpa agen -</option>
                                    {opsi?.agen.map((g) => (
                                        <option key={g.id} value={g.id}>
                                            {g.nama}
                                        </option>
                                    ))}
                                </select>
                            </Kolom>
                        </>
                    )}
                </ModalForm>
            )}
        </>
    );
}

/* ---------------- Tujuan & tarif ---------------- */

type FormTujuan = { id?: number; nama: string; label: string; tarif: string; aktif: boolean };

function TabTujuan({ onUbah }: { onUbah: () => void }) {
    const toast = useToast();
    const { data, gagal, muat } = useDaftar<Tujuan>('/staf/master/pelabuhan');
    const [form, setForm] = useState<FormTujuan | null>(null);
    return (
        <>
            <Kepala judul="Tujuan & Tarif Reguler">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setForm({ nama: '', label: '', tarif: '', aktif: true })}>
                    <Ikon nama="plus" />
                    Tambah Tujuan
                </button>
            </Kepala>
            {gagal ? (
                <Gagal pesan={gagal} onUlang={() => void muat()} />
            ) : !data ? (
                <Memuat />
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th scope="col">Tujuan</th>
                                <th scope="col" className="num">
                                    Tarif / orang
                                </th>
                                <th scope="col" className="num">
                                    Jadwal
                                </th>
                                <th scope="col">Status</th>
                                <th scope="col" className="text-right">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((t) => (
                                <tr key={t.id}>
                                    <td>
                                        <strong>{t.label}</strong>
                                    </td>
                                    <td className="num">{rupiah(t.tarif)}</td>
                                    <td className="num">{t.jumlah_jadwal}</td>
                                    <td>{t.aktif ? <span className="badge badge-success">Aktif</span> : <span className="badge badge-muted">Nonaktif</span>}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="btn btn-outline btn-sm"
                                                aria-label={`Ubah ${t.label}`}
                                                onClick={() => setForm({ id: t.id, nama: t.nama, label: t.label_asli ?? '', tarif: String(t.tarif), aktif: t.aktif })}
                                            >
                                                <Ikon nama="pencil" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {form && (
                <ModalForm
                    judul={form.id ? 'Ubah Tujuan' : 'Tambah Tujuan'}
                    onTutup={() => setForm(null)}
                    onSimpan={async () => {
                        await api(`/staf/master/pelabuhan${form.id ? `/${form.id}` : ''}`, {
                            method: form.id ? 'PUT' : 'POST',
                            json: { nama: form.nama.trim(), label: form.label.trim() || null, tarif: Number(form.tarif), aktif: form.aktif },
                        });
                        toast('Tujuan & tarif disimpan.');
                        void muat();
                        onUbah();
                    }}
                >
                    {(err) => (
                        <>
                            <Kolom id="t-nama" label="Nama tujuan" error={err.nama}>
                                <input id="t-nama" className="input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
                            </Kolom>
                            <Kolom id="t-label" label="Keterangan (opsional)" error={err.label} hint="Contoh: Bulungan, ditampilkan sebagai Tanjung Selor (Bulungan).">
                                <input id="t-label" className="input" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                            </Kolom>
                            <Kolom id="t-tarif" label="Tarif dewasa (Rp)" error={err.tarif} hint="Tarif baru hanya berlaku untuk pesanan berikutnya.">
                                <input id="t-tarif" type="number" min={1000} step={500} className="input" value={form.tarif} onChange={(e) => setForm({ ...form, tarif: e.target.value })} />
                            </Kolom>
                            <label className="checkbox">
                                <input type="checkbox" checked={form.aktif} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} />
                                <span>Tujuan aktif</span>
                            </label>
                        </>
                    )}
                </ModalForm>
            )}
        </>
    );
}

/* ---------------- Akun staf ---------------- */

type FormAkun = { id?: number; nama: string; username: string; password: string; peran: 'admin' | 'agen' | 'petugas'; no_hp: string; aktif: boolean };

function TabAkun({ onUbah }: { onUbah: () => void }) {
    const toast = useToast();
    const { pengguna } = useSesi();
    const [param, setParam] = useSearchParams();
    const [filterPeran, setFilterPeran] = useState<'semua' | FormAkun['peran']>('semua');
    const { data, gagal, muat } = useDaftar<AkunStaf>('/staf/master/akun');
    const [form, setForm] = useState<FormAkun | null>(null);

    const bukaTambah = useCallback((peran: FormAkun['peran']) => {
        setForm({ nama: '', username: '', password: '', peran, no_hp: '', aktif: true });
    }, []);

    useEffect(() => {
        const tambah = param.get('tambah');
        if (tambah === 'petugas' || tambah === 'agen' || tambah === 'admin') {
            bukaTambah(tambah);
            const baru = new URLSearchParams(param);
            baru.delete('tambah');
            setParam(baru, { replace: true });
        }
    }, [param, setParam, bukaTambah]);

    const daftar = data ? (filterPeran === 'semua' ? data : data.filter((u) => u.peran === filterPeran)) : null;

    return (
        <>
            <Kepala judul="Akun Staf">
                <select
                    className="input"
                    style={{ width: 'auto' }}
                    aria-label="Filter peran akun"
                    value={filterPeran}
                    onChange={(e) => setFilterPeran(e.target.value as typeof filterPeran)}
                >
                    <option value="semua">Semua peran</option>
                    <option value="petugas">Petugas</option>
                    <option value="agen">Agen Mitra</option>
                    <option value="admin">Admin</option>
                </select>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => bukaTambah('petugas')}>
                    <Ikon nama="plus" />
                    Tambah Petugas
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => bukaTambah('agen')}>
                    <Ikon nama="plus" />
                    Tambah Agen Mitra
                </button>
            </Kepala>
            <p className="muted mb-1">Penumpang tidak perlu dibuatkan akun: mereka masuk dengan Google. Gunakan tombol di atas untuk menambah akun Petugas, Agen Mitra, atau Admin.</p>
            {gagal ? (
                <Gagal pesan={gagal} onUlang={() => void muat()} />
            ) : !daftar ? (
                <Memuat />
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th scope="col">Nama</th>
                                <th scope="col">Username</th>
                                <th scope="col">Peran</th>
                                <th scope="col">No. HP</th>
                                <th scope="col">Login terakhir</th>
                                <th scope="col">Status</th>
                                <th scope="col" className="text-right">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {daftar.map((u) => (
                                <tr key={u.id}>
                                    <td>
                                        <strong>{u.nama}</strong>
                                        {u.peran === 'agen' && <small className="muted"> · {u.jumlah_kapal} kapal</small>}
                                    </td>
                                    <td>{u.username}</td>
                                    <td>
                                        <span className="peran-tag">{LABEL_PERAN[u.peran]}</span>
                                    </td>
                                    <td>{u.no_hp ?? '-'}</td>
                                    <td className="muted">{u.terakhir_login ? waktuSingkat(u.terakhir_login) : '-'}</td>
                                    <td>{u.aktif ? <span className="badge badge-success">Aktif</span> : <span className="badge badge-muted">Nonaktif</span>}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                type="button"
                                                className="btn btn-outline btn-sm"
                                                aria-label={`Ubah akun ${u.nama}`}
                                                onClick={() =>
                                                    setForm({
                                                        id: u.id,
                                                        nama: u.nama,
                                                        username: u.username ?? '',
                                                        password: '',
                                                        peran: u.peran as FormAkun['peran'],
                                                        no_hp: u.no_hp ?? '',
                                                        aktif: u.aktif,
                                                    })
                                                }
                                            >
                                                <Ikon nama="pencil" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {form && (
                <ModalForm
                    judul={form.id ? 'Ubah Akun' : 'Tambah Akun'}
                    onTutup={() => setForm(null)}
                    onSimpan={async () => {
                        await api(`/staf/master/akun${form.id ? `/${form.id}` : ''}`, {
                            method: form.id ? 'PUT' : 'POST',
                            json: { ...form, username: form.username.trim().toLowerCase(), password: form.password || null, no_hp: form.no_hp.trim() || null },
                        });
                        toast('Akun disimpan.');
                        void muat();
                        onUbah();
                    }}
                >
                    {(err) => (
                        <>
                            <Kolom id="u-nama" label="Nama" error={err.nama}>
                                <input id="u-nama" className="input" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
                            </Kolom>
                            <div className="field-row">
                                <Kolom id="u-username" label="Username" error={err.username}>
                                    <input
                                        id="u-username"
                                        className="input"
                                        autoCapitalize="none"
                                        value={form.username}
                                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                                    />
                                </Kolom>
                                <Kolom id="u-peran" label="Peran" error={err.peran}>
                                    <select
                                        id="u-peran"
                                        className="input"
                                        value={form.peran}
                                        disabled={form.id === pengguna?.id}
                                        onChange={(e) => setForm({ ...form, peran: e.target.value as FormAkun['peran'] })}
                                    >
                                        <option value="agen">Agen Mitra</option>
                                        <option value="petugas">Petugas</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </Kolom>
                            </div>
                            <Kolom id="u-pass" label={form.id ? 'Password baru (kosongkan jika tidak diganti)' : 'Password'} error={err.password} hint="Minimal 8 karakter.">
                                <input
                                    id="u-pass"
                                    type="password"
                                    className="input"
                                    autoComplete="new-password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                />
                            </Kolom>
                            <Kolom id="u-hp" label="No. HP (opsional)" error={err.no_hp}>
                                <input id="u-hp" className="input" value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} />
                            </Kolom>
                            <label className="checkbox">
                                <input type="checkbox" checked={form.aktif} disabled={form.id === pengguna?.id} onChange={(e) => setForm({ ...form, aktif: e.target.checked })} />
                                <span>Akun aktif (bisa login)</span>
                            </label>
                        </>
                    )}
                </ModalForm>
            )}
        </>
    );
}
