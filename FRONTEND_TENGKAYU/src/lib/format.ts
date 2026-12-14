/** Format angka, tanggal, dan jam gaya Indonesia (WITA). */

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad = (n: number) => String(n).padStart(2, '0');

export const rupiah = (n: number | null | undefined) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

/** "07:30" -> "07.30" */
export const jam = (s?: string | null) => (s ? String(s).slice(0, 5).replace(':', '.') : '');

/** 90 -> "1 j 30 m" */
export function durasiSingkat(menit: number): string {
    const j = Math.floor(menit / 60);
    const m = menit % 60;
    if (!j) return `${m} m`;
    return m ? `${j} j ${m} m` : `${j} j`;
}

/** 90 -> "± 1 jam 30 menit" */
export function durasiPanjang(menit: number | null | undefined): string {
    if (menit === null || menit === undefined) return '-';
    const j = Math.floor(menit / 60);
    const m = menit % 60;
    return `± ${[j ? `${j} jam` : '', m ? `${m} menit` : ''].filter(Boolean).join(' ')}`;
}

/** Tanggal hari ini menurut WITA, format YYYY-MM-DD. */
export function hariIni(): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(new Date());
}

export function tambahHari(tanggal: string, n: number): string {
    const [y, m, d] = tanggal.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

function bagian(s: string) {
    const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
    return { y, m, d, hari: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
}

/** "2026-11-12" -> "Kamis, 12 Nov 2026" */
export function tanggalPanjang(s: string): string {
    const { y, m, d, hari } = bagian(s);
    return `${HARI[hari]}, ${d} ${BULAN[m - 1]} ${y}`;
}

/** "2026-11-12" -> "12 Nov 2026" */
export function tanggalPendek(s: string): string {
    const { y, m, d } = bagian(s);
    return `${d} ${BULAN[m - 1]} ${y}`;
}

/** "2026-11-11 21:00:00" -> "11 Nov 2026, 21.00 WITA" */
export function waktuLengkap(s?: string | null): string {
    if (!s) return '-';
    return `${tanggalPendek(s)}, ${jam(String(s).slice(11, 16))} WITA`;
}

/** "2026-11-11 19:40:00" -> "11 Nov, 19.40" */
export function waktuSingkat(s?: string | null): string {
    if (!s) return '';
    const { m, d } = bagian(s);
    return `${d} ${BULAN[m - 1]}, ${jam(String(s).slice(11, 16))}`;
}

/** 754 -> "12:34" */
export function mmss(detik: number): string {
    const d = Math.max(0, Math.floor(detik));
    return `${pad(Math.floor(d / 60))}:${pad(d % 60)}`;
}

export function ukuranFile(byte: number): string {
    return byte >= 1024 * 1024 ? `${(byte / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(byte / 1024))} KB`;
}

export function inisial(nama: string): string {
    return nama
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((k) => k[0]!.toUpperCase())
        .join('');
}

export const penumpangTeks = (dewasa: number, bayi = 0) => `${dewasa} Dewasa${bayi ? ` + ${bayi} Bayi` : ''}`;
