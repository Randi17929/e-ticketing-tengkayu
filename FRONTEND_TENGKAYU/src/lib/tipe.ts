/** Bentuk data yang dikirim API backend. */

export type Peran = 'penumpang' | 'admin' | 'agen' | 'petugas';

export type Pengguna = {
    id: number;
    nama: string;
    email: string | null;
    username: string | null;
    avatar_url: string | null;
    no_hp: string | null;
    peran: Peran;
};

export type Info = {
    hari_ini: string;
    batas_hari_online: number;
    batas_bayar_online_menit: number;
    tutup_sebelum_berangkat_menit: number;
    maks_penumpang: number;
    rekening: { bank: string; nomor: string; atas_nama: string };
    kontak_cs: { whatsapp: string; telepon: string; email: string };
    google_client_id: string | null;
    recaptcha_site_key: string | null;
    login_uji: boolean;
};

export type Tujuan = {
    id: number;
    nama: string;
    label: string;
    label_asli: string | null;
    tarif: number;
    aktif: boolean;
    jumlah_jadwal: number;
    jam: string[];
    durasi_menit: number | null;
};

export type StatusJadwal = 'tersedia' | 'penuh' | 'ditutup' | 'dibatalkan';

export type Keberangkatan = { id?: number; status: 'ditunda' | 'dibatalkan'; jam_baru: string | null; alasan: string | null };

export type JadwalItem = {
    id: number;
    armada_id: number;
    nama: string;
    tujuan_id: number;
    tujuan: string;
    tujuan_label: string;
    harga: number;
    berangkat: string;
    tiba: string;
    berangkat_efektif: string;
    durasi_menit: number;
    dermaga: string;
    kapasitas: number;
    sisa_kursi: number;
    status: StatusJadwal;
    keberangkatan: Keberangkatan | null;
    agen: { nama: string; no_hp: string | null } | null;
    aktif: boolean;
};

export type StatusPesanan = 'menunggu_pembayaran' | 'menunggu_verifikasi' | 'lunas' | 'ditolak' | 'kedaluwarsa' | 'dibatalkan';
export type StatusRefund = 'tidak_ada' | 'perlu_refund' | 'sudah_refund';

export type Pembayaran = {
    id: number;
    metode: 'transfer' | 'qris' | 'setoran_agen';
    nama_file: string;
    ukuran_file: number;
    mime: string;
    status: 'menunggu' | 'disetujui' | 'ditolak';
    alasan_tolak: string | null;
    diunggah_pada: string | null;
    diverifikasi_pada: string | null;
};

export type PesananRingkas = {
    id: number;
    kode_booking: string;
    kanal: 'online' | 'agen';
    status: StatusPesanan;
    status_label: string;
    status_refund: StatusRefund;
    kapal: string;
    tujuan_label: string;
    tanggal: string;
    berangkat: string;
    nama_pemesan: string;
    email: string | null;
    no_hp: string | null;
    jumlah_penumpang: number;
    total_harga: number;
    batas_bayar: string | null;
    sisa_detik_bayar: number | null;
    dibuat_pada: string | null;
};

export type Pesanan = PesananRingkas & {
    asal: string;
    tujuan_id: number;
    jadwal_id: number;
    berangkat_jadwal: string;
    tiba: string;
    durasi_menit: number;
    dermaga: string;
    keberangkatan: Keberangkatan | null;
    jumlah_bayi: number;
    harga_satuan: number;
    catatan: string | null;
    diperbarui_pada: string | null;
    penumpang: { id: number; nama: string; kursi: string; naik_pada: string | null }[];
    pembayaran: Pembayaran | null;
    bisa_upload: boolean;
    bisa_batal: boolean;
    tiket_tersedia: boolean;
    qr_token: string | null;
    agen: { nama: string; no_hp: string | null } | null;
    timeline: { dibuat: string | null; diunggah: string | null; diverifikasi: string | null };
    riwayat: { aksi: string; keterangan: string | null; waktu: string | null }[];
    riwayat_pembayaran?: Pembayaran[];
    dibuat_oleh?: string | null;
};

export const KELAS_STATUS: Record<StatusPesanan, string> = {
    menunggu_pembayaran: 'badge-warning',
    menunggu_verifikasi: 'badge-info',
    lunas: 'badge-success',
    ditolak: 'badge-danger',
    kedaluwarsa: 'badge-muted',
    dibatalkan: 'badge-muted',
};

export const LABEL_REFUND: Record<StatusRefund, string> = {
    tidak_ada: '-',
    perlu_refund: 'Perlu refund',
    sudah_refund: 'Sudah refund',
};

/* ---------------------------- Portal staf ---------------------------- */

export type Ringkasan = {
    peran: Peran;
    hari_ini: string;
    perubahan_hari_ini: number;
    penumpang_hari_ini?: number;
    sudah_naik_hari_ini?: number;
    keberangkatan_hari_ini?: number;
    menunggu_verifikasi_online?: number;
    menunggu_konfirmasi_agen?: number;
    menunggu_pembayaran?: number;
    pesanan_hari_ini?: number;
    pendapatan_bulan_ini?: number;
    antrean?: PesananRingkas[];
    jadwal_aktif?: number;
    armada?: number;
    perlu_refund?: number;
    kapal_saya?: { id: number; nama: string; kapasitas: number }[];
};

export type Opsi = {
    pelabuhan: { id: number; label: string; tarif: number; aktif: boolean }[];
    armada: { id: number; nama: string; kapasitas: number }[];
    agen: { id: number; nama: string }[];
    batas_hari_agen: number;
};

export type JadwalStaf = JadwalItem & { jumlah_pesanan: number };

export type BarisManifes = {
    jadwal_id: number;
    kapal: string;
    tujuan_label: string;
    berangkat: string;
    dermaga: string;
    status: 'ditunda' | 'dibatalkan' | null;
    total: number;
    sudah_naik: number;
    penumpang: { id: number; nama: string; kursi: string; kode_booking: string; bayi: number; naik_pada: string | null }[];
};

export type Kelompok = { nama: string; pesanan: number; penumpang: number; pendapatan: number };
export type Laporan = {
    filter: { dari: string; sampai: string; pelabuhan_id?: number; armada_id?: number; kanal?: string };
    ringkasan: { jumlah_pesanan: number; jumlah_penumpang: number; pendapatan: number };
    per_hari: Kelompok[];
    per_rute: Kelompok[];
    per_kapal: Kelompok[];
    per_kanal: Kelompok[];
};

export type ArmadaMaster = {
    id: number;
    nama: string;
    kapasitas: number;
    sumber_kapasitas: 'resmi_2024' | 'nama_mirip' | 'perkiraan' | 'manual';
    agen_id: number | null;
    agen: string | null;
    jumlah_jadwal: number;
};
export type JadwalMaster = {
    id: number;
    armada_id: number;
    nama: string;
    kapasitas: number;
    pelabuhan_id: number;
    tujuan_label: string;
    berangkat: string;
    tiba: string;
    durasi_menit: number;
    dermaga: string;
    aktif: boolean;
};
export type AkunStaf = Pengguna & { aktif: boolean; jumlah_kapal: number; terakhir_login: string | null };

export const LABEL_PERAN: Record<Peran, string> = { penumpang: 'Penumpang', admin: 'Admin', agen: 'Agen Mitra', petugas: 'Petugas' };
