import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Ikon } from '../components/Ikon';
import { Gagal, Kosong, Memuat, useJudul } from '../components/Ui';
import { useSesi } from '../konteks/Sesi';
import { api, pesanError } from '../lib/api';
import { jam, rupiah, tanggalPanjang, tanggalPendek, waktuSingkat } from '../lib/format';
import type { Ringkasan } from '../lib/tipe';
import { JudulPortal, MENU_PORTAL } from './PortalLayout';

function Stat({ ikon, label, nilai, kelas = '' }: { ikon: string; label: string; nilai: string | number; kelas?: string }) {
    return (
        <div className={`card stat ${kelas}`}>
            <div className="feature-icon">
                <Ikon nama={ikon} />
            </div>
            <div>
                <small>{label}</small>
                <strong>{nilai}</strong>
            </div>
        </div>
    );
}

const KET: Record<string, string> = {
    '/portal/verifikasi': 'Periksa bukti transfer & setoran agen',
    '/portal/pesanan': 'Cari, lihat detail, pindah, batal',
    '/portal/booking': 'Pesan tiket untuk penumpang langsung',
    '/portal/keberangkatan': 'Tunda / batalkan karena cuaca',
    '/portal/scan': 'Pindai QR e-tiket saat boarding',
    '/portal/manifes': 'Daftar penumpang per keberangkatan',
    '/portal/laporan': 'Rekap penjualan & unduh Excel',
    '/portal/master': 'Jadwal, armada, tarif, akun staf',
};

export default function Dashboard() {
    useJudul('Dashboard Portal');
    const { pengguna } = useSesi();
    const peran = pengguna!.peran;
    const [r, setR] = useState<Ringkasan | null>(null);
    const [gagal, setGagal] = useState('');

    const muat = useCallback(async () => {
        setGagal('');
        try {
            setR(await api<Ringkasan>('/staf/ringkasan'));
        } catch (e) {
            setGagal(pesanError(e));
        }
    }, []);
    useEffect(() => {
        void muat();
    }, [muat]);

    const aksi = MENU_PORTAL.filter((m) => m.href !== '/portal' && m.peran.includes(peran));

    return (
        <main id="konten" className="page admin-page">
            <JudulPortal judul={`Halo, ${pengguna!.nama}`} sub={r ? tanggalPanjang(r.hari_ini) : undefined}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => void muat()}>
                    <Ikon nama="refresh" />
                    Muat Ulang
                </button>
            </JudulPortal>

            {gagal ? (
                <section className="card">
                    <Gagal pesan={gagal} onUlang={() => void muat()} />
                </section>
            ) : !r ? (
                <Memuat />
            ) : (
                <>
                    <div className="stat-grid">
                        {peran === 'admin' && (
                            <>
                                <Stat ikon="hourglass" label="Menunggu verifikasi (online)" nilai={r.menunggu_verifikasi_online ?? 0} kelas={r.menunggu_verifikasi_online ? 'warn' : ''} />
                                <Stat ikon="banknote" label="Setoran agen menunggu" nilai={r.menunggu_konfirmasi_agen ?? 0} kelas={r.menunggu_konfirmasi_agen ? 'warn' : ''} />
                                <Stat ikon="wallet" label="Pendapatan bulan ini" nilai={rupiah(r.pendapatan_bulan_ini)} kelas="ok" />
                                <Stat ikon="users" label="Penumpang naik hari ini" nilai={`${r.sudah_naik_hari_ini ?? 0} / ${r.penumpang_hari_ini ?? 0}`} />
                                <Stat ikon="ticket" label="Pesanan dibuat hari ini" nilai={r.pesanan_hari_ini ?? 0} />
                                <Stat ikon="alert" label="Perlu refund" nilai={r.perlu_refund ?? 0} kelas={r.perlu_refund ? 'warn' : ''} />
                            </>
                        )}
                        {peran === 'agen' && (
                            <>
                                <Stat ikon="hourglass" label="Setoran menunggu konfirmasi admin" nilai={r.menunggu_konfirmasi_agen ?? 0} kelas={r.menunggu_konfirmasi_agen ? 'warn' : ''} />
                                <Stat ikon="clock" label="Belum disetor / dibayar" nilai={r.menunggu_pembayaran ?? 0} />
                                <Stat ikon="wallet" label="Penjualan bulan ini" nilai={rupiah(r.pendapatan_bulan_ini)} kelas="ok" />
                                <Stat ikon="ship" label="Kapal yang Anda pegang" nilai={r.kapal_saya?.length ?? 0} />
                            </>
                        )}
                        {peran === 'petugas' && (
                            <>
                                <Stat ikon="users" label="Penumpang lunas hari ini" nilai={r.penumpang_hari_ini ?? 0} />
                                <Stat ikon="circle-check" label="Sudah naik kapal" nilai={r.sudah_naik_hari_ini ?? 0} kelas="ok" />
                                <Stat ikon="ship" label="Keberangkatan berpenumpang" nilai={r.keberangkatan_hari_ini ?? 0} />
                            </>
                        )}
                        {r.perubahan_hari_ini > 0 && <Stat ikon="alert" label="Jadwal berubah hari ini" nilai={r.perubahan_hari_ini} kelas="warn" />}
                    </div>

                    <section aria-labelledby="judul-aksi">
                        <h2 id="judul-aksi" className="section-title" style={{ textAlign: 'left' }}>
                            Menu Cepat
                        </h2>
                        <div className="kartu-aksi">
                            {aksi.map((m) => (
                                <Link key={m.href} to={m.href} className="card">
                                    <div className="feature-icon">
                                        <Ikon nama={m.ikon} />
                                    </div>
                                    <div>
                                        <strong>{m.teks}</strong>
                                        <small>{KET[m.href]}</small>
                                    </div>
                                </Link>
                            ))}
                            {peran === 'admin' && (
                                <Link to="/portal/master?tab=akun" className="card">
                                    <div className="feature-icon">
                                        <Ikon nama="users" />
                                    </div>
                                    <div>
                                        <strong>Akun Petugas & Agen</strong>
                                        <small>Tambah & kelola akun petugas dan agen mitra</small>
                                    </div>
                                </Link>
                            )}
                        </div>
                    </section>

                    {peran === 'agen' && r.kapal_saya && (
                        <section className="card" aria-labelledby="judul-kapal">
                            <h2 id="judul-kapal" className="card-title">
                                <Ikon nama="ship" />
                                Kapal yang Anda Pegang
                            </h2>
                            {r.kapal_saya.length ? (
                                <ul className="tarif-list">
                                    {r.kapal_saya.map((k) => (
                                        <li key={k.id}>
                                            <Ikon nama="ship" />
                                            <span>{k.nama}</span>
                                            <strong>{k.kapasitas} kursi</strong>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="muted">Belum ada kapal. Hubungi admin untuk dihubungkan ke kapal Anda.</p>
                            )}
                        </section>
                    )}

                    {r.antrean && (
                        <section className="card" aria-labelledby="judul-antre">
                            <div className="card-title-row">
                                <h2 id="judul-antre" className="card-title">
                                    <Ikon nama="hourglass" />
                                    Antrean Verifikasi
                                </h2>
                                {peran === 'admin' && (
                                    <Link to="/portal/verifikasi" className="btn btn-primary btn-sm">
                                        Buka Verifikasi
                                    </Link>
                                )}
                            </div>
                            {!r.antrean.length ? (
                                <Kosong pesan="Tidak ada bukti yang menunggu diperiksa." ikon="circle-check" />
                            ) : (
                                <div className="table-wrap">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th scope="col">Kode</th>
                                                <th scope="col">Pemesan</th>
                                                <th scope="col">Keberangkatan</th>
                                                <th scope="col">Kanal</th>
                                                <th scope="col" className="num">
                                                    Total
                                                </th>
                                                <th scope="col">Masuk</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {r.antrean.map((p) => (
                                                <tr key={p.id}>
                                                    <td>
                                                        <Link to={peran === 'admin' ? `/portal/verifikasi?kanal=${p.kanal}&id=${p.id}` : `/portal/pesanan/${p.id}`}>{p.kode_booking}</Link>
                                                    </td>
                                                    <td>{p.nama_pemesan}</td>
                                                    <td>
                                                        {p.kapal} · {tanggalPendek(p.tanggal)} {jam(p.berangkat)}
                                                    </td>
                                                    <td>{p.kanal === 'online' ? 'Online' : 'Agen'}</td>
                                                    <td className="num">{rupiah(p.total_harga)}</td>
                                                    <td className="muted">{waktuSingkat(p.dibuat_pada)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    )}
                </>
            )}
        </main>
    );
}
