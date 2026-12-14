/** Alamat tujuan setelah login: hanya path internal (cegah open redirect). */
export function amankanKembali(nilai: string | null, bawaan: string): string {
    if (!nilai || !nilai.startsWith('/') || nilai.startsWith('//') || nilai.startsWith('/\\')) return bawaan;
    return nilai;
}
