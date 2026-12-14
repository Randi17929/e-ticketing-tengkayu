/**
 * Google Identity Services (tombol "Masuk dengan Google").
 * Browser menerima ID token (JWT) dari Google, lalu token itu dikirim ke backend
 * dan diverifikasi di server (tanda tangan, audience = Client ID, email terverifikasi).
 */

type RespGoogle = { credential: string };
type GoogleId = {
    initialize: (o: { client_id: string; callback: (r: RespGoogle) => void; ux_mode?: 'popup'; auto_select?: boolean; cancel_on_tap_outside?: boolean }) => void;
    renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
    disableAutoSelect: () => void;
};
declare global {
    interface Window {
        google?: { accounts: { id: GoogleId } };
    }
}

let skrip: Promise<GoogleId> | null = null;

export function muatGoogle(): Promise<GoogleId> {
    skrip ??= new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve(window.google.accounts.id);
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error('Layanan Google tidak tersedia.')));
        s.onerror = () => {
            skrip = null;
            reject(new Error('Gagal memuat layanan login Google. Periksa koneksi internet.'));
        };
        document.head.append(s);
    });
    return skrip;
}

export async function pasangTombolGoogle(el: HTMLElement, clientId: string, onToken: (token: string) => void): Promise<void> {
    const gid = await muatGoogle();
    gid.initialize({ client_id: clientId, callback: (r) => onToken(r.credential), ux_mode: 'popup', cancel_on_tap_outside: true });
    el.replaceChildren();
    gid.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: Math.min(320, el.clientWidth || 320) });
}

export function keluarGoogle(): void {
    window.google?.accounts?.id?.disableAutoSelect();
}
