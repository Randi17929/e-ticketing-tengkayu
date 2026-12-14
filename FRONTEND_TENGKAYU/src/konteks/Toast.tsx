import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Ikon } from '../components/Ikon';

type Jenis = 'success' | 'danger' | 'info' | 'warning';
const IKON: Record<Jenis, string> = { success: 'circle-check', danger: 'circle-x', info: 'info', warning: 'alert' };

const ToastKonteks = createContext<(pesan: string, jenis?: Jenis) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toast, setToast] = useState<{ pesan: string; jenis: Jenis; id: number } | null>(null);
    const timer = useRef<number | undefined>(undefined);

    const tampil = useCallback((pesan: string, jenis: Jenis = 'success') => {
        window.clearTimeout(timer.current);
        setToast({ pesan, jenis, id: Date.now() });
        timer.current = window.setTimeout(() => setToast(null), 4500);
    }, []);

    return (
        <ToastKonteks.Provider value={tampil}>
            {children}
            {toast && (
                <div key={toast.id} className={`toast alert alert-${toast.jenis}`} role="status">
                    <Ikon nama={IKON[toast.jenis]} />
                    <div>{toast.pesan}</div>
                </div>
            )}
        </ToastKonteks.Provider>
    );
}

export const useToast = () => useContext(ToastKonteks);
