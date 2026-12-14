import { rupiah } from './format';

/** Menyalin teks ke clipboard dengan fallback agar tetap bekerja di HTTP maupun HTTPS. */
export async function salinKeClipboard(teks: string): Promise<boolean> {
    if (navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(teks);
            return true;
        } catch {
            // Lanjut ke fallback textarea bila izin clipboard ditolak atau non-HTTPS
        }
    }
    try {
        const area = document.createElement('textarea');
        area.value = teks;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.pointerEvents = 'none';
        document.body.appendChild(area);
        area.select();
        area.setSelectionRange(0, teks.length);
        const berhasil = document.execCommand('copy');
        document.body.removeChild(area);
        return berhasil;
    } catch {
        return false;
    }
}

function picuUnduh(url: string, namaFile: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = namaFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

/** Merender /qris-simulasi.svg ke PNG beresolusi tinggi lengkap dengan info pesanan agar bisa dibaca galeri m-banking. */
export async function unduhGambarQris(kodeBooking: string, totalHarga: number): Promise<void> {
    const namaBersih = kodeBooking.replace(/[^a-zA-Z0-9_-]/g, '') || 'TENGKAYU';
    const namaFile = `QRIS-${namaBersih}.png`;

    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Gagal memuat gambar QRIS'));
            el.src = '/qris-simulasi.svg';
        });

        const lebar = 660;
        const tinggi = 880;
        const canvas = document.createElement('canvas');
        canvas.width = lebar;
        canvas.height = tinggi;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas tidak tersedia');

        // Latar putih penuh agar aman dibuka di galeri mode gelap
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, lebar, tinggi);

        // Gambar QRIS utama (skala proporsional dari 220x260 -> 550x650)
        const qrW = 550;
        const qrH = 650;
        const qrX = (lebar - qrW) / 2;
        const qrY = 32;
        ctx.drawImage(img, qrX, qrY, qrW, qrH);

        // Garis pemisah & informasi kode booking + nominal bayar
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(55, 706);
        ctx.lineTo(lebar - 55, 706);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#64748b';
        ctx.font = '600 22px Inter, Arial, sans-serif';
        ctx.fillText(`Kode Booking: ${kodeBooking}`, lebar / 2, 752);

        ctx.fillStyle = '#0369a1';
        ctx.font = '800 34px Inter, Arial, sans-serif';
        ctx.fillText(`Total Bayar: ${rupiah(totalHarga)}`, lebar / 2, 804);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 18px Inter, Arial, sans-serif';
        ctx.fillText('Pelabuhan Tengkayu I Tarakan · E-Ticketing Speedboat', lebar / 2, 846);

        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('Gagal membuat file PNG');

        const blobUrl = URL.createObjectURL(blob);
        picuUnduh(blobUrl, namaFile);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch {
        // Fallback langsung ke file SVG jika browser memblokir canvas
        picuUnduh('/qris-simulasi.svg', `QRIS-${namaBersih}.svg`);
    }
}
