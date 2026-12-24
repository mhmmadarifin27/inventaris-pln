// ==========================================
// Mock & Sample Data PT PLN (Persero)
// ==========================================

import type { Barang, TransaksiMasuk, TransaksiKeluar, DashboardStats, ChartDataPoint, User, KartuKendali } from '@/types';

export const mockCurrentUser: User = {
  id: 'admin-001',
  name: 'Admin Gudang PLN',
  nip: '199205102018011002',
  email: 'admin@pln.co.id',
  role: 'admin',
  bidang: 'Keuangan, SDM & Umum',
  avatar_url: null,
  is_active: true,
  created_at: '2026-01-01',
};

export const mockUsers: User[] = [
  mockCurrentUser,
  {
    id: 'usr-000',
    name: 'Pegawai PLN',
    nip: '199505122020011001',
    email: 'pegawai@pln.co.id',
    role: 'user',
    bidang: '',
    avatar_url: null,
    is_active: true,
    created_at: '2026-01-01',
  },
];

export const SAMPLE_BARANG_PLN: Barang[] = [
  {
    id: 1,
    kode_barang: 'PLN-MAT-001',
    nama_barang: 'Kabel SR Twist 2x10 mm²',
    id_kategori: 2,
    id_satuan: 4,
    id_lokasi: 3,
    stok: 250,
    stok_minimum: 50,
    foto_url: null,
    deskripsi: 'Kabel Sambungan Rumah (SR) Twisted 2x10 mm²',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 2, nama_kategori: 'Material Jaringan & Kabel', deskripsi: 'Kabel SR/TR/TM, konektor, isolator, dan aksesoris tiang', created_at: '' },
    satuan: { id: 4, nama_satuan: 'Meter', created_at: '' },
    lokasi: { id: 3, nama_lokasi: 'Rak Kabel & Aksesoris', deskripsi: 'Area penyimpanan kabel, konektor, dan material jaringan', created_at: '' },
  },
  {
    id: 2,
    kode_barang: 'PLN-APP-001',
    nama_barang: 'MCB 1 Phase 6A (CL6)',
    id_kategori: 3,
    id_satuan: 1,
    id_lokasi: 2,
    stok: 40,
    stok_minimum: 10,
    foto_url: null,
    deskripsi: 'Miniature Circuit Breaker 1 Phase 6 Ampere SPLN',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 3, nama_kategori: 'Alat Pengukur & Pembatas (APP)', deskripsi: 'kWh meter, MCB, box APP, dan segel PLN', created_at: '' },
    satuan: { id: 1, nama_satuan: 'Buah', created_at: '' },
    lokasi: { id: 2, nama_lokasi: 'Rak APP & Meter', deskripsi: 'Rak penyimpanan kWh meter, MCB, dan segel', created_at: '' },
  },
  {
    id: 3,
    kode_barang: 'PLN-APP-002',
    nama_barang: 'kWh Meter Prabayar 1 Phase',
    id_kategori: 3,
    id_satuan: 2,
    id_lokasi: 2,
    stok: 25,
    stok_minimum: 5,
    foto_url: null,
    deskripsi: 'kWh Meter Prabayar 1 Phase Standar PLN',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 3, nama_kategori: 'Alat Pengukur & Pembatas (APP)', deskripsi: 'kWh meter, MCB, box APP, dan segel PLN', created_at: '' },
    satuan: { id: 2, nama_satuan: 'Unit', created_at: '' },
    lokasi: { id: 2, nama_lokasi: 'Rak APP & Meter', deskripsi: 'Rak penyimpanan kWh meter, MCB, dan segel', created_at: '' },
  },
  {
    id: 4,
    kode_barang: 'PLN-K3L-001',
    nama_barang: 'Helm Safety Proyek PLN',
    id_kategori: 4,
    id_satuan: 1,
    id_lokasi: 5,
    stok: 15,
    stok_minimum: 4,
    foto_url: null,
    deskripsi: 'Helm Pelindung Kerja Lapangan Kuning/Putih SNI',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 4, nama_kategori: 'Perlengkapan K3 & APD', deskripsi: 'Helm safety, sarung tangan isolasi, body harness, rompi kerja', created_at: '' },
    satuan: { id: 1, nama_satuan: 'Buah', created_at: '' },
    lokasi: { id: 5, nama_lokasi: 'Ruang K3 & APD', deskripsi: 'Tempat penyimpanan perlengkapan keselamatan kerja', created_at: '' },
  },
  {
    id: 5,
    kode_barang: 'PLN-ATK-001',
    nama_barang: 'Kertas HVS A4 80gr',
    id_kategori: 1,
    id_satuan: 6,
    id_lokasi: 4,
    stok: 30,
    stok_minimum: 8,
    foto_url: null,
    deskripsi: 'Kertas HVS Ukuran A4 80gr untuk administrasi & SPBJ',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 1, nama_kategori: 'Alat Tulis Kantor & Cetakan', deskripsi: 'Perlengkapan tulis, formulir, dan administrasi kantor', created_at: '' },
    satuan: { id: 6, nama_satuan: 'Rim', created_at: '' },
    lokasi: { id: 4, nama_lokasi: 'Gudang ATK & Arsip', deskripsi: 'Ruang penyimpanan ATK, cetakan, dan dokumen', created_at: '' },
  },
  {
    id: 6,
    kode_barang: 'PLN-IT-001',
    nama_barang: 'Toner Printer LaserJet',
    id_kategori: 5,
    id_satuan: 2,
    id_lokasi: 4,
    stok: 6,
    stok_minimum: 2,
    foto_url: null,
    deskripsi: 'Toner Cartridge Printer LaserJet Operasional Kantor',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    kategori: { id: 5, nama_kategori: 'Peralatan Komputer & IT', deskripsi: 'Perangkat keras, toner printer, dan jaringan kantor', created_at: '' },
    satuan: { id: 2, nama_satuan: 'Unit', created_at: '' },
    lokasi: { id: 4, nama_lokasi: 'Gudang ATK & Arsip', deskripsi: 'Ruang penyimpanan ATK, cetakan, dan dokumen', created_at: '' },
  },
];

export const ALL_SAMPLE_BARANG_PLN: Barang[] = SAMPLE_BARANG_PLN;

export const mockBarang: Barang[] = [];

export const SAMPLE_TRANSAKSI_MASUK: TransaksiMasuk[] = [
  {
    id: 1,
    no_dokumen: 'BM-2026/08/001',
    tanggal: '2026-08-10',
    sumber: 'Pembelian',
    no_referensi: 'NOTA/2026/08/001',
    items: [
      { id_barang: 5, jumlah: 20, harga_satuan: 52000, keterangan: 'Pengadaan Kertas HVS Kantor', barang: SAMPLE_BARANG_PLN[4] },
      { id_barang: 6, jumlah: 4, harga_satuan: 1150000, keterangan: 'Toner Printer Operasional', barang: SAMPLE_BARANG_PLN[5] },
    ],
    keterangan: 'Pengadaan ATK & perlengkapan IT operasional unit',
    created_by: 'admin-001',
    created_at: '2026-08-10',
  },
  {
    id: 2,
    no_dokumen: 'BM-2026/09/001',
    tanggal: '2026-09-05',
    sumber: 'Dari Unit Induk',
    no_referensi: 'BAST/PLN-LOG/2026/09/001',
    items: [
      { id_barang: 1, jumlah: 250, harga_satuan: 12000, keterangan: 'Droping Kabel SR 2x10 mm²', barang: SAMPLE_BARANG_PLN[0] },
      { id_barang: 2, jumlah: 40, harga_satuan: 65000, keterangan: 'Droping MCB 1 Phase 6A', barang: SAMPLE_BARANG_PLN[1] },
      { id_barang: 3, jumlah: 25, harga_satuan: 350000, keterangan: 'Droping kWh Meter Prabayar', barang: SAMPLE_BARANG_PLN[2] },
    ],
    keterangan: 'Droping material APP & jaringan dari Gudang Unit Induk PLN',
    created_by: 'admin-001',
    created_at: '2026-09-05',
  },
];
export const mockTransaksiMasuk: TransaksiMasuk[] = [];

export const SAMPLE_TRANSAKSI_KELUAR: TransaksiKeluar[] = [
  {
    id: 1,
    no_dokumen: 'BK-2026/09/001',
    tanggal: '2026-09-12',
    tim_pemohon: 'konstruksi',
    nama_tim: 'Konstruksi & Penyambungan',
    penanggung_jawab: 'Supervisor Konstruksi',
    nip_pj: '19910925 201601 1 005',
    status: 'approved',
    items: [
      { id_barang: 1, jumlah: 100, keterangan: 'Penyambungan Baru (PB) Pelanggan', barang: SAMPLE_BARANG_PLN[0] },
      { id_barang: 2, jumlah: 10, keterangan: 'Pemasangan MCB 6A', barang: SAMPLE_BARANG_PLN[1] },
      { id_barang: 3, jumlah: 10, keterangan: 'Pemasangan kWh Meter Prabayar', barang: SAMPLE_BARANG_PLN[2] },
    ],
    keterangan: 'Kebutuhan material pasang baru & tambah daya pelanggan',
    created_by: 'admin-001',
    created_at: '2026-09-12',
  },
  {
    id: 2,
    no_dokumen: 'BK-2026/09/002',
    tanggal: '2026-09-18',
    tim_pemohon: 'k3l',
    nama_tim: 'K3L & Keamanan',
    penanggung_jawab: 'Pejabat K3L & Keamanan',
    nip_pj: '19940228 201901 1 008',
    status: 'approved',
    items: [
      { id_barang: 4, jumlah: 5, keterangan: 'Kelengkapan APD Tim Yantek', barang: SAMPLE_BARANG_PLN[3] },
    ],
    keterangan: 'Distribusi helm safety untuk tim pelayanan teknik',
    created_by: 'admin-001',
    created_at: '2026-09-18',
  },
];
export const mockTransaksiKeluar: TransaksiKeluar[] = [];

export const mockDashboardStats: DashboardStats = {
  totalBarang: 6,
  totalStokRendah: 0,
  totalTransaksiMasukBulanIni: 0,
  totalTransaksiKeluarBulanIni: 0,
  totalNilaiPersediaan: 0,
  pendingRequests: 0,
};

export const mockChartData: ChartDataPoint[] = [
  { bulan: 'Mei', masuk: 0, keluar: 0 },
  { bulan: 'Jun', masuk: 0, keluar: 0 },
  { bulan: 'Jul', masuk: 0, keluar: 0 },
  { bulan: 'Agt', masuk: 0, keluar: 0 },
  { bulan: 'Sep', masuk: 0, keluar: 0 },
  { bulan: 'Okt', masuk: 0, keluar: 0 },
];

export const SAMPLE_KARTU_KENDALI: KartuKendali[] = [];
