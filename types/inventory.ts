export type UserRole = 'admin' | 'user';
export type TransactionStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfile {
  id: string;
  name: string;
  nip?: string;
  email: string;
  role: UserRole;
  bidang: string;
  phone?: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface MasterItem {
  id: number;
  nama: string;
  deskripsi?: string | null;
}

export interface TimPemohon {
  id: number;
  nama_tim: string;
  penanggung_jawab: string;
  nip_pj: string;
}

export interface Barang {
  id: number;
  kode_barang: string;
  nama_barang: string;
  id_kategori: number | null;
  id_satuan: number | null;
  id_lokasi: number | null;
  stok: number;
  stok_baseline?: number;
  stok_minimum: number;
  foto_url: string | null;
  deskripsi: string | null;
  kategori?: { id: number; nama_kategori: string } | null;
  satuan?: { id: number; nama_satuan: string } | null;
  lokasi?: { id: number; nama_lokasi: string } | null;
  created_at?: string;
  updated_at?: string;
}

export interface TxLineItem {
  id_barang: number;
  nama_barang: string;
  kode_barang?: string;
  satuan?: string;
  jumlah: number;
  barang?: Partial<Barang>;
}

export interface TransaksiMasuk {
  id: number;
  no_dokumen: string;
  id_barang: number | null;
  jumlah: number;
  tanggal: string;
  sumber: string;
  no_surat_jalan?: string | null;
  keterangan?: string | null;
  created_by?: string | null;
  created_at?: string;
  // Hasil uraian JSON keterangan
  note?: string;
  no_referensi?: string;
  items: TxLineItem[];
}

export interface TransaksiKeluar {
  id: number;
  no_dokumen: string;
  id_barang: number | null;
  jumlah: number;
  tanggal: string;
  tujuan: string;
  pemohon: string;
  keterangan?: string | null;
  created_by?: string | null;
  approved_by?: string | null;
  status: TransactionStatus;
  created_at?: string;
  // Hasil uraian JSON keterangan
  note?: string;
  jenis_pengeluaran?: string;
  nama_tim?: string;
  penanggung_jawab?: string;
  nip_pj?: string;
  items: TxLineItem[];
}

export interface PejabatConfig {
  nama: string;
  nip: string;
  jabatan: string;
  peran?: string;
}

export interface InstansiConfig {
  nama_aplikasi: string;
  tagline: string;
  nama_instansi: string;
  nama_unit: string;
  kode_unit: string;
  kota: string;
  alamat: string;
  website: string;
  email: string;
  pejabat_kpb: PejabatConfig;
  pengelola_persediaan: PejabatConfig;
}

export const DEFAULT_INSTANSI_CONFIG: InstansiConfig = {
  nama_aplikasi: 'SIGUDA',
  tagline: 'Sistem Informasi Gudang',
  nama_instansi: 'PT PLN INDONESIA POWER',
  nama_unit: 'UNIT BISNIS PEMBANGKITAN (UBP) KERAMASAN',
  kode_unit: 'UBP KERAMASAN',
  kota: 'Palembang',
  alamat: 'Jl. Ki Merogan, Kel. Kemang Agung, Kec. Kertapati, Kota Palembang, Sumatera Selatan',
  website: 'https://www.plnindonesiapower.co.id',
  email: 'gudang.keramasan@plnindonesiapower.co.id',
  pejabat_kpb: {
    nama: 'Manager UBP Keramasan',
    nip: '19780101 200501 1 001',
    jabatan: 'Manager Unit Bisnis Pembangkitan',
    peran: 'Kuasa Pengguna Barang (KPB)',
  },
  pengelola_persediaan: {
    nama: 'Admin Gudang PLN',
    nip: '19920510 201801 1 002',
    jabatan: 'Supervisor Gudang & Logistik',
    peran: 'Pengelola Persediaan',
  },
};

export interface KartuKendaliEntry {
  tanggal: string;
  no_dokumen: string;
  uraian: string;
  masuk: number;
  keluar: number;
  saldo: number;
}

export interface KartuKendaliSummary {
  barang: Barang;
  tahun: number;
  stock_awal_tahun: number;
  totalMasuk: number;
  totalKeluar: number;
  sisaAkhir: number;
  entries: KartuKendaliEntry[];
}

export interface LaporanRow {
  id_barang: number;
  kode_barang: string;
  nama_barang: string;
  kategori: string;
  satuan: string;
  saldo_awal: number;
  pembelian: number;
  transfer_masuk: number;
  total_masuk: number;
  pengeluaran: number;
  saldo_akhir: number;
}
