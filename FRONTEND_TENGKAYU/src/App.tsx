import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { LayoutPenumpang } from './components/Layout';
import { Memuat } from './components/Ui';
import { WajibLogin } from './components/WajibLogin';
import type { Peran } from './lib/tipe';
import Beranda from './pages/Beranda';
import DataPemesanan from './pages/DataPemesanan';
import DetailPesanan from './pages/DetailPesanan';
import ETiket from './pages/ETiket';
import JadwalKapal from './pages/JadwalKapal';
import Masuk from './pages/Masuk';
import Pembayaran from './pages/Pembayaran';
import PesananSaya from './pages/PesananSaya';
import { Bantuan, InfoJadwal, Panduan, Syarat, TidakDitemukan } from './pages/Statis';
import { PortalLayout } from './portal/PortalLayout';

// Halaman portal staf dimuat terpisah agar situs penumpang tetap ringan.
const MasukStaf = lazy(() => import('./portal/MasukStaf'));
const Dashboard = lazy(() => import('./portal/Dashboard'));
const Verifikasi = lazy(() => import('./portal/Verifikasi'));
const DaftarPesanan = lazy(() => import('./portal/DaftarPesanan'));
const DetailPesananStaf = lazy(() => import('./portal/DetailPesananStaf'));
const CetakTiket = lazy(() => import('./portal/CetakTiket'));
const BookingManual = lazy(() => import('./portal/BookingManual'));
const Keberangkatan = lazy(() => import('./portal/Keberangkatan'));
const Scan = lazy(() => import('./portal/Scan'));
const Manifes = lazy(() => import('./portal/Manifes'));
const Laporan = lazy(() => import('./portal/Laporan'));
const DataMaster = lazy(() => import('./portal/DataMaster'));

const penumpang = (el: ReactNode) => (
    <WajibLogin peran={['penumpang']} ke="/masuk">
        {el}
    </WajibLogin>
);
const staf = (peran: Peran[], el: ReactNode) => (
    <WajibLogin peran={peran} ke="/portal/masuk">
        {el}
    </WajibLogin>
);

function GulirKeAtas() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

export default function App() {
    return (
        <>
            <GulirKeAtas />
            <Suspense
                fallback={
                    <main className="page">
                        <Memuat teks="Memuat halaman..." />
                    </main>
                }
            >
                <Routes>
                    <Route element={<LayoutPenumpang />}>
                        <Route index element={<Beranda />} />
                        <Route path="jadwal" element={<JadwalKapal />} />
                        <Route path="masuk" element={<Masuk />} />
                        <Route path="pesan" element={penumpang(<DataPemesanan />)} />
                        <Route path="pesanan" element={penumpang(<PesananSaya />)} />
                        <Route path="pesanan/:kode" element={penumpang(<DetailPesanan />)} />
                        <Route path="pesanan/:kode/bayar" element={penumpang(<Pembayaran />)} />
                        <Route path="pesanan/:kode/tiket" element={penumpang(<ETiket />)} />
                        <Route path="info-jadwal" element={<InfoJadwal />} />
                        <Route path="panduan-pembayaran" element={<Panduan />} />
                        <Route path="syarat-ketentuan" element={<Syarat />} />
                        <Route path="bantuan" element={<Bantuan />} />
                        <Route path="portal/masuk" element={<MasukStaf />} />
                        <Route path="*" element={<TidakDitemukan />} />
                    </Route>

                    <Route path="portal" element={staf(['admin', 'agen', 'petugas'], <PortalLayout />)}>
                        <Route index element={<Dashboard />} />
                        <Route path="verifikasi" element={staf(['admin'], <Verifikasi />)} />
                        <Route path="pesanan" element={staf(['admin', 'agen'], <DaftarPesanan />)} />
                        <Route path="pesanan/:id" element={staf(['admin', 'agen'], <DetailPesananStaf />)} />
                        <Route path="pesanan/:id/tiket" element={staf(['admin', 'agen'], <CetakTiket />)} />
                        <Route path="booking" element={staf(['admin', 'agen'], <BookingManual />)} />
                        <Route path="keberangkatan" element={staf(['admin', 'agen'], <Keberangkatan />)} />
                        <Route path="scan" element={staf(['admin', 'petugas'], <Scan />)} />
                        <Route path="manifes" element={staf(['admin', 'petugas'], <Manifes />)} />
                        <Route path="laporan" element={staf(['admin', 'agen'], <Laporan />)} />
                        <Route path="master" element={staf(['admin'], <DataMaster />)} />
                        <Route path="*" element={<TidakDitemukan />} />
                    </Route>
                </Routes>
            </Suspense>
        </>
    );
}
