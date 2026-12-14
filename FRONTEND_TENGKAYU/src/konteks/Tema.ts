/** Tema terang / gelap disimpan di localStorage (data tampilan, tidak sensitif). */
export function temaSekarang(): 'light' | 'dark' {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function gantiTema(): 'light' | 'dark' {
    const berikut = temaSekarang() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = berikut;
    try {
        localStorage.setItem('theme', berikut);
    } catch {
        /* abaikan */
    }
    return berikut;
}
