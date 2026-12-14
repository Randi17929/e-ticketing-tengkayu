/**
 * Pembungkus fetch untuk API Laravel (Sanctum, login berbasis session/cookie).
 * - Cookie dikirim otomatis (same-origin lewat proxy Vite / satu domain saat hosting).
 * - Request yang mengubah data (POST/PUT/DELETE) membawa header X-XSRF-TOKEN.
 * - Pesan error Laravel {message, errors} diubah menjadi ApiError.
 */

export class ApiError extends Error {
    status: number;
    errors: Record<string, string>;

    constructor(message: string, status: number, errors: Record<string, string> = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

type Opsi = {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    json?: unknown;
    form?: FormData;
    signal?: AbortSignal;
};

function bacaCookie(nama: string): string | null {
    const cocok = document.cookie.match(new RegExp(`(?:^|; )${nama}=([^;]*)`));
    return cocok ? decodeURIComponent(cocok[1]) : null;
}

let csrfSiap: Promise<void> | null = null;
function siapkanCsrf(paksa = false): Promise<void> {
    if (paksa || !bacaCookie('XSRF-TOKEN')) {
        csrfSiap = fetch('/sanctum/csrf-cookie', { credentials: 'include' }).then(() => undefined);
    }
    return csrfSiap ?? Promise.resolve();
}

async function kirim(path: string, opsi: Opsi): Promise<Response> {
    const method = opsi.method ?? (opsi.json || opsi.form ? 'POST' : 'GET');
    const headers: Record<string, string> = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
    let body: BodyInit | undefined;
    if (opsi.form) body = opsi.form;
    else if (opsi.json !== undefined) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(opsi.json);
    }
    if (method !== 'GET') {
        await siapkanCsrf();
        const token = bacaCookie('XSRF-TOKEN');
        if (token) headers['X-XSRF-TOKEN'] = token;
    }
    return fetch(`/api${path}`, { method, headers, body, credentials: 'include', signal: opsi.signal });
}

export async function api<T = unknown>(path: string, opsi: Opsi = {}): Promise<T> {
    let res: Response;
    try {
        res = await kirim(path, opsi);
        if (res.status === 419) {
            // Token CSRF kedaluwarsa (mis. tab dibiarkan lama): ambil ulang lalu coba sekali lagi.
            await siapkanCsrf(true);
            res = await kirim(path, opsi);
        }
    } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') throw err;
        throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internet atau pastikan server backend berjalan.', 0);
    }

    let isi: { data?: T; message?: string; errors?: Record<string, string[] | string> } = {};
    try {
        isi = await res.json();
    } catch {
        /* respons bukan JSON */
    }

    if (!res.ok) {
        const errors: Record<string, string> = {};
        for (const [k, v] of Object.entries(isi.errors ?? {})) errors[k] = Array.isArray(v) ? v[0] : v;
        const pesan = isi.message || (res.status >= 500 ? 'Terjadi kesalahan pada server. Coba lagi beberapa saat.' : `Permintaan gagal (${res.status}).`);
        throw new ApiError(pesan, res.status, errors);
    }
    return isi.data as T;
}

export const pesanError = (err: unknown): string => (err instanceof Error ? err.message : 'Terjadi kesalahan.');
