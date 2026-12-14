/**
 * Google reCAPTCHA v2 ("Saya bukan robot") untuk mencegah spam saat mengirim bukti pembayaran.
 * Skrip resmi Google dimuat satu kali secara dinamis dan dirender eksplisit ke elemen target.
 */

type OpsiRender = {
    sitekey: string;
    theme?: 'light' | 'dark';
    size?: 'normal' | 'compact';
    callback: (token: string) => void;
    'expired-callback'?: () => void;
    'error-callback'?: () => void;
};

type Grecaptcha = {
    ready: (cb: () => void) => void;
    render: (el: HTMLElement, opsi: OpsiRender) => number;
    reset: (widgetId?: number) => void;
};

declare global {
    interface Window {
        grecaptcha?: Grecaptcha;
    }
}

let skrip: Promise<Grecaptcha> | null = null;

export function muatRecaptcha(): Promise<Grecaptcha> {
    skrip ??= new Promise((resolve, reject) => {
        if (window.grecaptcha?.render) {
            return window.grecaptcha.ready(() => resolve(window.grecaptcha!));
        }
        const s = document.createElement('script');
        s.src = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=id';
        s.async = true;
        s.defer = true;
        s.onload = () => {
            if (!window.grecaptcha?.ready) {
                skrip = null;
                return reject(new Error('Layanan reCAPTCHA tidak tersedia.'));
            }
            window.grecaptcha.ready(() => resolve(window.grecaptcha!));
        };
        s.onerror = () => {
            skrip = null;
            reject(new Error('Gagal memuat reCAPTCHA. Periksa koneksi internet Anda.'));
        };
        document.head.append(s);
    });
    return skrip;
}

export function resetRecaptcha(widgetId: number | null): void {
    if (widgetId !== null && window.grecaptcha?.reset) {
        try {
            window.grecaptcha.reset(widgetId);
        } catch {
            // Abaikan bila widget sudah dilepas dari DOM
        }
    }
}
