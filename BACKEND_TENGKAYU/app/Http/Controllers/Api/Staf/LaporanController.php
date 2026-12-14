<?php

namespace App\Http\Controllers\Api\Staf;

use App\Http\Controllers\Controller;
use App\Models\Pemesanan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Laporan penjualan = tiket berstatus Lunas, berdasarkan tanggal keberangkatan.
 * Agen Mitra hanya melihat penjualan kapalnya.
 */
class LaporanController extends Controller
{
    use Akses;

    public function index(Request $request): JsonResponse
    {
        [$filter, $data] = $this->ambil($request);

        return response()->json(['data' => [
            'filter' => $filter,
            'ringkasan' => $this->ringkasan($data),
            'per_hari' => $this->kelompok($data, fn ($p) => $p->tanggal),
            'per_rute' => $this->kelompok($data, fn ($p) => $p->jadwal->pelabuhan->label_tampil),
            'per_kapal' => $this->kelompok($data, fn ($p) => $p->jadwal->armada->nama),
            'per_kanal' => $this->kelompok($data, fn ($p) => $p->kanal === 'online' ? 'Online' : 'Agen Mitra'),
        ]]);
    }

    public function excel(Request $request): StreamedResponse
    {
        [$filter, $data] = $this->ambil($request);
        $buku = new Spreadsheet;
        $buku->getProperties()->setCreator('E-Ticketing Tengkayu')->setTitle('Laporan Penjualan');

        // Lembar 1: ringkasan
        $r = $buku->getActiveSheet()->setTitle('Ringkasan');
        $ring = $this->ringkasan($data);
        $baris = [
            ['Laporan Penjualan Tiket Speedboat - Pelabuhan Tengkayu'],
            ['Periode', Carbon::parse($filter['dari'])->format('d/m/Y').' s.d. '.Carbon::parse($filter['sampai'])->format('d/m/Y')],
            ['Dicetak', now()->format('d/m/Y H:i').' WITA'],
            [],
            ['Jumlah pesanan', $ring['jumlah_pesanan']],
            ['Jumlah penumpang', $ring['jumlah_penumpang']],
            ['Total pendapatan (Rp)', $ring['pendapatan']],
            [],
            ['Per Rute', 'Pesanan', 'Penumpang', 'Pendapatan (Rp)'],
        ];
        foreach ($this->kelompok($data, fn ($p) => $p->jadwal->pelabuhan->label_tampil) as $k) {
            $baris[] = [$k['nama'], $k['pesanan'], $k['penumpang'], $k['pendapatan']];
        }
        $baris[] = [];
        $baris[] = ['Per Kanal', 'Pesanan', 'Penumpang', 'Pendapatan (Rp)'];
        foreach ($this->kelompok($data, fn ($p) => $p->kanal === 'online' ? 'Online' : 'Agen Mitra') as $k) {
            $baris[] = [$k['nama'], $k['pesanan'], $k['penumpang'], $k['pendapatan']];
        }
        $r->fromArray($baris);
        $r->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        foreach ([9, 11 + count($this->kelompok($data, fn ($p) => $p->jadwal->pelabuhan_id))] as $n) {
            $this->kepala($r, "A{$n}:D{$n}");
        }

        // Lembar 2: detail per pesanan
        $d = $buku->createSheet()->setTitle('Detail');
        $d->fromArray([['Kode Booking', 'Tgl Berangkat', 'Jam', 'Kapal', 'Tujuan', 'Kanal', 'Pemesan', 'Email', 'No. HP', 'Penumpang', 'Bayi', 'Tarif (Rp)', 'Total (Rp)']]);
        $this->kepala($d, 'A1:M1');
        $d->fromArray($data->map(fn ($p) => [
            $p->kode_booking, Carbon::parse($p->tanggal)->format('d/m/Y'), $p->jadwal->jam('waktu_berangkat'),
            $p->jadwal->armada->nama, $p->jadwal->pelabuhan->label_tampil, $p->kanal === 'online' ? 'Online' : 'Agen',
            $p->nama_pemesan, $p->email, $p->no_hp, $p->jumlah_penumpang, $p->jumlah_bayi, $p->harga_satuan, $p->total_harga,
        ])->all(), null, 'A2');
        foreach ([$r, $d] as $sheet) {
            foreach (range('A', $sheet->getHighestColumn()) as $kolom) {
                $sheet->getColumnDimension($kolom)->setAutoSize(true);
            }
        }
        $d->getStyle('L:M')->getNumberFormat()->setFormatCode('#,##0');
        $r->getStyle('B5:D40')->getNumberFormat()->setFormatCode('#,##0');

        $nama = 'laporan-penjualan-'.$filter['dari'].'-sd-'.$filter['sampai'].'.xlsx';

        return response()->streamDownload(fn () => (new Xlsx($buku))->save('php://output'), $nama, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    private function ambil(Request $request): array
    {
        $f = $request->validate([
            'dari' => ['nullable', 'date_format:Y-m-d'],
            'sampai' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:dari'],
            'pelabuhan_id' => ['nullable', 'integer'],
            'armada_id' => ['nullable', 'integer'],
            'kanal' => ['nullable', 'in:online,agen'],
        ]);
        $f['dari'] ??= now()->startOfMonth()->toDateString();
        $f['sampai'] ??= now()->endOfMonth()->toDateString();

        $data = $this->batasiPesanan(Pemesanan::query(), $request->user())
            ->with(['jadwal.armada', 'jadwal.pelabuhan'])
            ->where('status', 'lunas')
            ->whereBetween('tanggal', [$f['dari'], $f['sampai']])
            ->when($f['kanal'] ?? null, fn ($q, $v) => $q->where('kanal', $v))
            ->when($f['pelabuhan_id'] ?? null, fn ($q, $v) => $q->whereHas('jadwal', fn ($j) => $j->where('pelabuhan_id', $v)))
            ->when($f['armada_id'] ?? null, fn ($q, $v) => $q->whereHas('jadwal', fn ($j) => $j->where('armada_id', $v)))
            ->orderBy('tanggal')->orderBy('id')
            ->get();

        return [$f, $data];
    }

    private function ringkasan(Collection $data): array
    {
        return [
            'jumlah_pesanan' => $data->count(),
            'jumlah_penumpang' => (int) $data->sum('jumlah_penumpang'),
            'pendapatan' => (int) $data->sum('total_harga'),
        ];
    }

    private function kelompok(Collection $data, callable $kunci): array
    {
        return $data->groupBy($kunci)->map(fn ($g, $nama) => [
            'nama' => (string) $nama,
            'pesanan' => $g->count(),
            'penumpang' => (int) $g->sum('jumlah_penumpang'),
            'pendapatan' => (int) $g->sum('total_harga'),
        ])->sortByDesc('pendapatan')->values()->all();
    }

    private function kepala($sheet, string $rentang): void
    {
        $sheet->getStyle($rentang)->getFont()->setBold(true)->getColor()->setRGB('FFFFFF');
        $sheet->getStyle($rentang)->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('0369A1');
    }
}
