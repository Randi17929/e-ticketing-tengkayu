import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { keluarGoogle } from '../lib/google';
import type { Pengguna } from '../lib/tipe';

type Sesi = {
    pengguna: Pengguna | null;
    memuat: boolean;
    masuk: (p: Pengguna) => void;
    keluar: () => Promise<void>;
    muatUlang: () => Promise<Pengguna | null>;
};

const SesiKonteks = createContext<Sesi | null>(null);

export function SesiProvider({ children }: { children: ReactNode }) {
    const [pengguna, setPengguna] = useState<Pengguna | null>(null);
    const [memuat, setMemuat] = useState(true);

    const muatUlang = useCallback(async () => {
        try {
            const p = await api<Pengguna | null>('/auth/saya');
            setPengguna(p);
            return p;
        } catch {
            setPengguna(null);
            return null;
        } finally {
            setMemuat(false);
        }
    }, []);

    useEffect(() => {
        void muatUlang();
    }, [muatUlang]);

    const keluar = useCallback(async () => {
        try {
            await api('/auth/keluar', { method: 'POST' });
        } finally {
            keluarGoogle();
            setPengguna(null);
        }
    }, []);

    const nilai = useMemo(() => ({ pengguna, memuat, masuk: setPengguna, keluar, muatUlang }), [pengguna, memuat, keluar, muatUlang]);
    return <SesiKonteks.Provider value={nilai}>{children}</SesiKonteks.Provider>;
}

export function useSesi(): Sesi {
    const s = useContext(SesiKonteks);
    if (!s) throw new Error('useSesi harus di dalam SesiProvider');
    return s;
}
