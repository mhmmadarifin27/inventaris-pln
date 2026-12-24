import type { Barang, TransaksiKeluar, TransaksiMasuk, TxLineItem } from '~/types/inventory';

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatDateShort(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function getMonthName(month: number): string {
  return BULAN[month - 1] || '';
}

export function getStokStatus(stok: number, stokMinimum: number): 'aman' | 'rendah' | 'habis' {
  if (stok <= 0) return 'habis';
  if (stok <= stokMinimum) return 'rendah';
  return 'aman';
}

export function angkaKeTerbilang(num: number): string {
  const dasar = [
    '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan',
    'Sepuluh', 'Sebelas',
  ];
  if (num < 12) return dasar[num];
  if (num < 20) return `${dasar[num - 10]} Belas`;
  if (num < 100) return `${dasar[Math.floor(num / 10)]} Puluh${num % 10 ? ` ${dasar[num % 10]}` : ''}`;
  if (num < 200) return `Seratus${num % 100 ? ` ${angkaKeTerbilang(num % 100)}` : ''}`;
  if (num < 1000) return `${dasar[Math.floor(num / 100)]} Ratus${num % 100 ? ` ${angkaKeTerbilang(num % 100)}` : ''}`;
  if (num < 2000) return `Seribu${num % 1000 ? ` ${angkaKeTerbilang(num % 1000)}` : ''}`;
  if (num < 1000000) {
    return `${angkaKeTerbilang(Math.floor(num / 1000))} Ribu${num % 1000 ? ` ${angkaKeTerbilang(num % 1000)}` : ''}`;
  }
  return String(num);
}

export function getTeksBeritaAcaraOpname(d: Date | string = new Date()): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return `Pada hari ini ${HARI[date.getDay()]}, Tanggal ${angkaKeTerbilang(date.getDate())} Bulan ${getMonthName(date.getMonth() + 1)} Tahun ${angkaKeTerbilang(date.getFullYear())}, kami telah melaksanakan opname phisik barang persediaan dengan hasil rincian sebagai berikut:`;
}

export function formatTanggalTandaTangan(d: Date | string = new Date(), kota = 'Palembang'): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return `${kota}, ${date.getDate()} ${getMonthName(date.getMonth() + 1)} ${date.getFullYear()}`;
}

export function getAvailableYears(additionalDates: string[] = []): number[] {
  const startYear = 2025;
  const currentYear = new Date().getFullYear();
  const parsedYears = additionalDates
    .map((d) => Number(String(d || '').split('T')[0].split('-')[0]))
    .filter((y) => !Number.isNaN(y) && y >= 2000 && y <= 2100);
  const endYear = Math.max(currentYear + 5, 2030, ...parsedYears);
  const set = new Set<number>();
  for (let y = startYear; y <= endYear; y++) set.add(y);
  for (const y of parsedYears) if (y >= 2020) set.add(y);
  return Array.from(set).sort((a, b) => a - b);
}

export function hydrateTransaksiMasuk(raw: any, barangMap: Map<number, Barang>): TransaksiMasuk {
  let meta: any = {};
  if (typeof raw.keterangan === 'string' && raw.keterangan.startsWith('{')) {
    try { meta = JSON.parse(raw.keterangan); } catch {}
  }
  let items: TxLineItem[] = Array.isArray(meta.items) ? meta.items : [];
  if (items.length === 0 && raw.id_barang) {
    const b = barangMap.get(Number(raw.id_barang));
    items = [{
      id_barang: Number(raw.id_barang),
      nama_barang: b?.nama_barang || `Barang #${raw.id_barang}`,
      kode_barang: b?.kode_barang || '-',
      satuan: b?.satuan?.nama_satuan || 'Unit',
      jumlah: Number(raw.jumlah) || 0,
    }];
  }
  return {
    ...raw,
    note: meta.note ?? (typeof raw.keterangan === 'string' && !raw.keterangan.startsWith('{') ? raw.keterangan : ''),
    no_referensi: meta.no_referensi || raw.no_surat_jalan || '',
    sumber: meta.sumber || raw.sumber || 'Pembelian',
    items: items.map((it: any) => {
      const b = barangMap.get(Number(it.id_barang || it.barang?.id));
      return {
        id_barang: Number(it.id_barang || it.barang?.id || 0),
        nama_barang: it.nama_barang || it.barang?.nama_barang || b?.nama_barang || '-',
        kode_barang: it.kode_barang || it.barang?.kode_barang || b?.kode_barang || '-',
        satuan: it.satuan || it.barang?.satuan?.nama_satuan || b?.satuan?.nama_satuan || 'Unit',
        jumlah: Number(it.jumlah) || 0,
      };
    }),
  };
}

export function hydrateTransaksiKeluar(raw: any, barangMap: Map<number, Barang>): TransaksiKeluar {
  let meta: any = {};
  if (typeof raw.keterangan === 'string' && raw.keterangan.startsWith('{')) {
    try { meta = JSON.parse(raw.keterangan); } catch {}
  }
  let items: TxLineItem[] = Array.isArray(meta.items) ? meta.items : [];
  if (items.length === 0 && raw.id_barang) {
    const b = barangMap.get(Number(raw.id_barang));
    items = [{
      id_barang: Number(raw.id_barang),
      nama_barang: b?.nama_barang || `Barang #${raw.id_barang}`,
      kode_barang: b?.kode_barang || '-',
      satuan: b?.satuan?.nama_satuan || 'Unit',
      jumlah: Number(raw.jumlah) || 0,
    }];
  }
  return {
    ...raw,
    note: meta.note ?? (typeof raw.keterangan === 'string' && !raw.keterangan.startsWith('{') ? raw.keterangan : ''),
    jenis_pengeluaran: meta.jenis_pengeluaran || 'habis_pakai',
    nama_tim: meta.nama_tim || raw.tujuan || '-',
    penanggung_jawab: meta.penanggung_jawab || raw.pemohon || '-',
    nip_pj: meta.nip_pj || '-',
    items: items.map((it: any) => {
      const b = barangMap.get(Number(it.id_barang || it.barang?.id));
      return {
        id_barang: Number(it.id_barang || it.barang?.id || 0),
        nama_barang: it.nama_barang || it.barang?.nama_barang || b?.nama_barang || '-',
        kode_barang: it.kode_barang || it.barang?.kode_barang || b?.kode_barang || '-',
        satuan: it.satuan || it.barang?.satuan?.nama_satuan || b?.satuan?.nama_satuan || 'Unit',
        jumlah: Number(it.jumlah) || 0,
      };
    }),
  };
}
