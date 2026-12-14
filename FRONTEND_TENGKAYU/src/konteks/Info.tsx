import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { Info } from '../lib/tipe';

/** Pengaturan umum dari server (aturan pemesanan, rekening, kontak CS, Client ID Google). */
const BAWAAN: Info = {
    hari_ini: '',
    batas_hari_online: 7,
    batas_bayar_online_menit: 15,
    tutup_sebelum_berangkat_menit: 60,
    maks_penumpang: 10,
    rekening: { bank: 'Bank Contoh', nomor: '1234 5678 90', atas_nama: 'E-Ticketing Tengkayu' },
    kontak_cs: { whatsapp: '0812-0000-1234', telepon: '(0551) 000-123', email: 'cs@eticketing-tengkayu.id' },
    google_client_id: null,
    recaptcha_site_key: null,
    login_uji: false,
};

const InfoKonteks = createContext<Info>(BAWAAN);

export function InfoProvider({ children }: { children: ReactNode }) {
    const [info, setInfo] = useState<Info>(BAWAAN);
    useEffect(() => {
        api<Info>('/info')
            .then(setInfo)
            .catch(() => undefined); // tetap pakai nilai bawaan bila server belum siap
    }, []);
    return <InfoKonteks.Provider value={info}>{children}</InfoKonteks.Provider>;
}

export const useInfo = () => useContext(InfoKonteks);
