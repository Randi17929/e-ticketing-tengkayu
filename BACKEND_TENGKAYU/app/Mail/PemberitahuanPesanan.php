<?php

namespace App\Mail;

use App\Models\Pemesanan;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Carbon;

class PemberitahuanPesanan extends Mailable
{
    use Queueable;

    public function __construct(public Pemesanan $pemesanan, public string $jenis, public array $tambahan = []) {}

    public function envelope(): Envelope
    {
        $kode = $this->pemesanan->kode_booking;
        $judul = match ($this->jenis) {
            'dibuat' => "Pesanan {$kode} dibuat - selesaikan pembayaran",
            'ditolak' => "Bukti pembayaran {$kode} ditolak",
            'lunas', 'dikonfirmasi' => "E-tiket {$kode} sudah terbit",
            'keberangkatan' => "Perubahan keberangkatan untuk {$kode}",
            'dipindah' => "Tiket {$kode} dipindah ke jadwal lain",
            'dibatalkan' => "Pesanan {$kode} dibatalkan",
            default => "Informasi pesanan {$kode}",
        };

        return new Envelope(subject: $judul.' | E-Ticketing Tengkayu');
    }

    public function content(): Content
    {
        $p = $this->pemesanan;
        $j = $p->jadwal;
        $batas = $p->batas_bayar ? Carbon::parse($p->batas_bayar)->format('d/m/Y H.i').' WITA' : '-';

        $paragraf = match ($this->jenis) {
            'dibuat' => $p->kanal === 'online'
                ? ["Pesanan Anda sudah kami terima. Selesaikan pembayaran dan unggah bukti sebelum <strong>{$batas}</strong> (15 menit). Lewat dari itu, pesanan otomatis kedaluwarsa dan kursi dilepas."]
                : ['Booking Anda sudah dicatat oleh Agen Mitra dan sedang menunggu konfirmasi admin.'],
            'ditolak' => ['Bukti pembayaran Anda ditolak dengan alasan: <strong>'.e($p->pembayaran->last()?->alasan_tolak).'</strong>.', "Silakan unggah ulang bukti yang benar sebelum <strong>{$batas}</strong>."],
            'lunas' => ['Pembayaran Anda sudah diverifikasi. E-tiket bisa dibuka di menu <strong>Pesanan Saya</strong>. Tunjukkan QR code e-tiket saat boarding.'],
            'dikonfirmasi' => ['Booking Anda sudah dikonfirmasi admin. Tunjukkan e-tiket (cetak dari Agen Mitra) saat boarding.'],
            'keberangkatan' => [e($this->tambahan['pesan'] ?? 'Ada perubahan pada keberangkatan Anda.')],
            'dipindah' => ['Tiket Anda dipindah ke jadwal di bawah ini tanpa biaya tambahan. Nomor kursi bisa berubah, silakan cek e-tiket terbaru.'],
            'dibatalkan' => ['Pesanan Anda dibatalkan. Alasan: <strong>'.e($this->tambahan['alasan'] ?? '-').'</strong>.', $p->status_refund === 'perlu_refund' ? 'Dana akan dikembalikan sesuai ketentuan. Petugas kami akan menghubungi Anda.' : ''],
            default => [],
        };

        return new Content(view: 'emails.pemesanan', with: [
            'p' => $p,
            'paragraf' => array_filter($paragraf),
            'rincian' => [
                'Kode Booking' => $p->kode_booking,
                'Kapal' => $j->armada->nama,
                'Rute' => 'Tarakan (Tengkayu) → '.$j->pelabuhan->label_tampil,
                'Tanggal' => Carbon::parse($p->tanggal)->locale('id')->translatedFormat('l, j F Y'),
                'Berangkat' => $j->jam('waktu_berangkat').' WITA',
                'Dermaga' => $j->dermaga,
                'Penumpang' => $p->penumpang->map(fn ($x) => $x->nama.' ('.\App\Models\Penumpang::labelKursi($x->nomor_kursi).')')->join(', ').($p->jumlah_bayi ? " + {$p->jumlah_bayi} bayi" : ''),
                'Total' => 'Rp '.number_format($p->total_harga, 0, ',', '.'),
            ],
            'tautan' => rtrim(config('tengkayu.frontend_url'), '/').'/pesanan/'.$p->kode_booking,
            'denganTautan' => $p->kanal === 'online',
        ]);
    }
}
