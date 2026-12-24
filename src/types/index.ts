// ==========================================
// SIMPAN PLN - Type Definitions & Config
// Sistem Informasi Manajemen Persediaan PT PLN (Persero)
// ==========================================

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  nip: string;
  email: string;
  role: UserRole;
  bidang: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Kategori {
  id: number;
  nama_kategori: string;
  deskripsi: string | null;
  created_at: string;
}

export interface Satuan {
  id: number;
  nama_satuan: string;
  created_at: string;
}

export interface Lokasi {
  id: number;
  nama_lokasi: string;
  deskripsi: string | null;
  created_at: string;
}

export interface Barang {
  id: number;
  kode_barang: string;
  nama_barang: string;
  id_kategori: number;
  id_satuan: number;
  id_lokasi: number;
  stok: number;
  stok_minimum: number;
  foto_url: string | null;
  deskripsi: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  kategori?: Kategori;
  satuan?: Satuan;
  lokasi?: Lokasi;
}

// ==========================================
// Identitas Unit PLN & Pejabat Penandatangan
// ==========================================

export interface PejabatInfo {
  nama: string;
  nip: string;
  jabatan: string;
  peran: string;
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
  pejabat_kpb: PejabatInfo;
  pengelola_persediaan: PejabatInfo;
}

export const PEJABAT_KPB: PejabatInfo = {
  nama: 'Manager Unit PLN',
  nip: '19850101 201001 1 001',
  jabatan: 'Manager Unit Pelaksana',
  peran: 'Pejabat Berwenang / Mengetahui',
};

export const PENGELOLA_PERSEDIAAN: PejabatInfo = {
  nama: 'Admin Gudang PLN',
  nip: '19920510 201801 1 002',
  jabatan: 'Staf Administrasi Gudang & Logistik',
  peran: 'Administrator Gudang / Petugas Persediaan',
};

export const DEFAULT_INSTANSI_CONFIG: InstansiConfig = {
  nama_aplikasi: 'SIGUDA',
  tagline: 'Sistem Informasi Gudang',
  nama_instansi: 'PT PLN INDONESIA POWER',
  nama_unit: 'UNIT BISNIS PEMBANGKITAN (UBP) KERAMASAN',
  kode_unit: 'UBP KERAMASAN',
  kota: 'Palembang',
  alamat: 'Jl. Ki Merogan, Kel. Kemang Agung, Kec. Kertapati, Kota Palembang, Sumatera Selatan',
  website: 'https://www.plnindonesiapower.co.id',
  email: 'gudang@pln.co.id',
  pejabat_kpb: PEJABAT_KPB,
  pengelola_persediaan: PENGELOLA_PERSEDIAAN,
};

export const INSTANSI_STORAGE_KEY = 'simpan_pln_instansi_config';

export function getStoredInstansiConfig(): InstansiConfig {
  if (typeof window === 'undefined') return DEFAULT_INSTANSI_CONFIG;
  try {
    const raw = localStorage.getItem(INSTANSI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Otomatis migrasikan nama default lama "SIMPAN PLN" ke "SIGUDA"
      const isOldDefault = parsed.nama_aplikasi === 'SIMPAN PLN';
      return {
        ...DEFAULT_INSTANSI_CONFIG,
        ...parsed,
        ...(isOldDefault
          ? {
              nama_aplikasi: DEFAULT_INSTANSI_CONFIG.nama_aplikasi,
              tagline: DEFAULT_INSTANSI_CONFIG.tagline,
              nama_instansi: DEFAULT_INSTANSI_CONFIG.nama_instansi,
              nama_unit: DEFAULT_INSTANSI_CONFIG.nama_unit,
              kode_unit: DEFAULT_INSTANSI_CONFIG.kode_unit,
            }
          : {}),
        pejabat_kpb: {
          ...DEFAULT_INSTANSI_CONFIG.pejabat_kpb,
          ...(parsed.pejabat_kpb || {}),
        },
        pengelola_persediaan: {
          ...DEFAULT_INSTANSI_CONFIG.pengelola_persediaan,
          ...(parsed.pengelola_persediaan || {}),
        },
      };
    }
  } catch (e) {
    console.error(e);
  }
  return DEFAULT_INSTANSI_CONFIG;
}

export function saveStoredInstansiConfig(config: InstansiConfig): InstansiConfig {
  const normalized: InstansiConfig = {
    ...DEFAULT_INSTANSI_CONFIG,
    ...config,
    pejabat_kpb: {
      ...DEFAULT_INSTANSI_CONFIG.pejabat_kpb,
      ...(config.pejabat_kpb || {}),
    },
    pengelola_persediaan: {
      ...DEFAULT_INSTANSI_CONFIG.pengelola_persediaan,
      ...(config.pengelola_persediaan || {}),
    },
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(INSTANSI_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent('instansiConfigUpdated', { detail: normalized }));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error(e);
    }
  }
  return normalized;
}

// ==========================================
// Bidang / Bagian Pemohon & Penanggung Jawab
// ==========================================

export interface TimPemohon {
  id: string;
  nama_tim: string;
  penanggung_jawab: string;
  nip_pj: string;
}

export const TIM_PEMOHON_LIST: TimPemohon[] = [
  { id: 'manajemen', nama_tim: 'Manajemen Unit', penanggung_jawab: 'Manager Unit PLN', nip_pj: '19840115 200901 1 001' },
  { id: 'keuangan-umum', nama_tim: 'Keuangan, SDM & Umum', penanggung_jawab: 'Supervisor Umum & SDM', nip_pj: '19880420 201201 2 002' },
  { id: 'perencanaan', nama_tim: 'Perencanaan & Evaluasi', penanggung_jawab: 'Asman Perencanaan', nip_pj: '19890712 201401 1 003' },
  { id: 'jaringan', nama_tim: 'Operasi & Pemeliharaan Jaringan', penanggung_jawab: 'Supervisor Teknik / Jaringan', nip_pj: '19900318 201501 1 004' },
  { id: 'konstruksi', nama_tim: 'Konstruksi & Penyambungan', penanggung_jawab: 'Supervisor Konstruksi', nip_pj: '19910925 201601 1 005' },
  { id: 'transaksi-energi', nama_tim: 'Transaksi Energi (TE)', penanggung_jawab: 'Supervisor Transaksi Energi', nip_pj: '19921104 201701 2 006' },
  { id: 'pelayanan', nama_tim: 'Pelayanan Pelanggan & Pemasaran', penanggung_jawab: 'Supervisor Pelayanan Pelanggan', nip_pj: '19930614 201801 2 007' },
  { id: 'k3l', nama_tim: 'K3L & Keamanan', penanggung_jawab: 'Pejabat K3L & Keamanan', nip_pj: '19940228 201901 1 008' },
];

/**
 * Format nama penanggung jawab agar huruf depan tiap kata kapital dan gelar akademik tetap rapi.
 */
export function formatNamaPJ(name?: string | null): string {
  if (!name) return '';
  const trimmed = name.trim();
  if (!trimmed) return '';

  const parts = trimmed.split(',');
  const namePart = parts[0].trim();
  const degrees = parts.slice(1).map(d => d.trim()).filter(Boolean);

  const formattedName = namePart
    .split(/\s+/)
    .map(word => {
      if (word.includes('.')) {
        return word
          .split('.')
          .map(segment => segment ? segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase() : '')
          .join('.');
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');

  if (degrees.length === 0) {
    return formattedName;
  }

  const degreeMap: Record<string, string> = {
    'st': 'S.T.',
    's.t': 'S.T.',
    's.t.': 'S.T.',
    'mt': 'M.T.',
    'm.t': 'M.T.',
    'm.t.': 'M.T.',
    'sst': 'SST',
    's.st.': 'S.ST.',
    's.st': 'S.ST.',
    'm.si.': 'M.Si.',
    'm.si': 'M.Si.',
    's.si': 'S.Si',
    's.si.': 'S.Si',
    's.kom': 'S.Kom',
    's.kom.': 'S.Kom',
    's.e': 'S.E.',
    's.e.': 'S.E.',
    'mm': 'M.M.',
    'm.m.': 'M.M.',
    'a.md': 'A.Md.',
    'a.md.': 'A.Md.',
  };

  const formattedDegrees = degrees.map(deg => {
    const key = deg.toLowerCase().replace(/\s+/g, '');
    return degreeMap[key] || deg;
  }).join(', ');

  return `${formattedName}, ${formattedDegrees}`;
}

export function getStoredTimList(): TimPemohon[] {
  if (typeof window === 'undefined') return TIM_PEMOHON_LIST;
  try {
    const stored = localStorage.getItem('sipersedia_tim_list');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((t: TimPemohon) => ({
          ...t,
          penanggung_jawab: formatNamaPJ(t.penanggung_jawab),
        }));
      }
    }
  } catch (e) {
    console.error(e);
  }
  return TIM_PEMOHON_LIST;
}

export function saveStoredTimList(timList: TimPemohon[]): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized = timList.map(t => ({
      ...t,
      penanggung_jawab: formatNamaPJ(t.penanggung_jawab),
    }));
    localStorage.setItem('sipersedia_tim_list', JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent('timListUpdated', { detail: normalized }));
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    console.error(e);
  }
}

// ==========================================
// Transaksi Masuk
// ==========================================

export type SumberBarangMasuk =
  | 'Pembelian'
  | 'Dari Unit Induk'
  | 'Transfer Antar Gudang'
  | 'Dari Provinsi'
  | 'Transfer Masuk';

export interface TransaksiMasukItem {
  id_barang: number;
  jumlah: number;
  harga_satuan: number | null;
  keterangan: string | null;
  satuan?: string;
  barang?: Barang;
}

export interface TransaksiMasuk {
  id: number;
  no_dokumen: string;
  tanggal: string;
  sumber: SumberBarangMasuk;
  no_referensi: string | null;
  items: TransaksiMasukItem[];
  keterangan: string | null;
  created_by: string;
  created_at: string;
  user?: User;
}

// ==========================================
// Transaksi Keluar / Permintaan & Pengeluaran Barang
// ==========================================

export type JenisPengeluaran = 'habis_pakai' | 'rusak' | 'usang';

export interface TransaksiKeluarItem {
  id_barang: number;
  jumlah: number;
  keterangan: string | null;
  jenis_pengeluaran?: JenisPengeluaran;
  barang?: Barang;
}

export interface TransaksiKeluar {
  id: number;
  no_dokumen: string;
  tanggal: string;
  tim_pemohon: string;
  nama_tim: string;
  penanggung_jawab: string;
  nip_pj: string;
  jenis_pengeluaran?: JenisPengeluaran;
  status?: 'pending' | 'approved' | 'rejected';
  items: TransaksiKeluarItem[];
  keterangan: string | null;
  created_by: string;
  created_at: string;
  user?: User;
}

// ==========================================
// Kartu Kendali Persediaan
// ==========================================

export interface KartuKendaliEntry {
  id: number;
  tanggal: string;
  no_referensi: string;
  uraian: string;
  masuk: number;
  keluar: number;
  sisa: number;
}

export interface KartuKendali {
  id_barang: number;
  kode_barang: string | null;
  nama_barang: string;
  satuan: string;
  tahun: number;
  proyek_rutin?: string;
  halaman?: number;
  stock_awal_tahun?: number;
  entries: KartuKendaliEntry[];
  pengeluaran_bulanan?: { [bulan: number]: number };
}

// ==========================================
// Laporan Rekapitulasi Persediaan
// ==========================================

export interface LaporanBulanan {
  id: number;
  bulan: number;
  tahun: number;
  data_rekapitulasi: RekapitulasiItem[];
  generated_by: string;
  created_at: string;
}

export interface RekapitulasiItem {
  id_barang: number;
  nama_barang: string;
  kode_barang: string;
  satuan: string;
  saldo_awal: number;
  pembelian: number;
  transfer_masuk: number;
  pengeluaran: number;
  total_persediaan: number;
  barang_rusak: number;
  barang_usang: number;
}

export interface RekapitulasiReportItem {
  no: number;
  uraian_barang: string;
  satuan: string;
  saldo_awal: number;
  pembelian: number;
  transfer_masuk: number;
  pengeluaran: number;
  total_persediaan: number;
  barang_rusak: number;
  barang_usang: number;
  perTim: Record<string, number>;
  sisa: number;
}

// Dashboard stats
export interface DashboardStats {
  totalBarang: number;
  totalStokRendah: number;
  totalTransaksiMasukBulanIni: number;
  totalTransaksiKeluarBulanIni: number;
  totalNilaiPersediaan: number;
  pendingRequests: number;
}

// Chart data
export interface ChartDataPoint {
  bulan: string;
  masuk: number;
  keluar: number;
}

// Navigation
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  adminOnly?: boolean;
  badge?: number;
}
