import type {
  Barang,
  MasterItem,
  TimPemohon,
  TransaksiKeluar,
  TransaksiMasuk,
} from '~/types/inventory';
import { hydrateTransaksiKeluar, hydrateTransaksiMasuk } from '~/utils/format';

export function useInventory() {
  const barangList = useState<Barang[]>('siguda_barang', () => []);
  const kategoriList = useState<MasterItem[]>('siguda_kategori', () => []);
  const satuanList = useState<MasterItem[]>('siguda_satuan', () => []);
  const lokasiList = useState<MasterItem[]>('siguda_lokasi', () => []);
  const timList = useState<TimPemohon[]>('siguda_tim', () => []);
  const transaksiMasuk = useState<TransaksiMasuk[]>('siguda_tx_masuk', () => []);
  const transaksiKeluar = useState<TransaksiKeluar[]>('siguda_tx_keluar', () => []);
  const isLoading = useState<boolean>('siguda_inv_loading', () => false);

  const fetchMasterAll = async () => {
    const [kat, sat, lok, tim] = await Promise.all([
      $fetch<{ data: MasterItem[] }>('/api/master-data?tipe=kategori').catch(() => ({ data: [] })),
      $fetch<{ data: MasterItem[] }>('/api/master-data?tipe=satuan').catch(() => ({ data: [] })),
      $fetch<{ data: MasterItem[] }>('/api/master-data?tipe=lokasi').catch(() => ({ data: [] })),
      $fetch<{ data: TimPemohon[] }>('/api/master-data?tipe=tim').catch(() => ({ data: [] })),
    ]);
    kategoriList.value = kat.data || [];
    satuanList.value = sat.data || [];
    lokasiList.value = lok.data || [];
    timList.value = tim.data || [];
  };

  const fetchAll = async () => {
    isLoading.value = true;
    try {
      const [bRes, tmRes, tkRes] = await Promise.all([
        $fetch<{ data: Barang[] }>('/api/barang').catch(() => ({ data: [] })),
        $fetch<{ data: any[] }>('/api/transaksi-masuk').catch(() => ({ data: [] })),
        $fetch<{ data: any[] }>('/api/transaksi-keluar').catch(() => ({ data: [] })),
        fetchMasterAll(),
      ]);

      barangList.value = bRes.data || [];
      const bMap = new Map<number, Barang>(barangList.value.map((b) => [b.id, b]));
      transaksiMasuk.value = (tmRes.data || []).map((r) => hydrateTransaksiMasuk(r, bMap));
      transaksiKeluar.value = (tkRes.data || []).map((r) => hydrateTransaksiKeluar(r, bMap));
    } finally {
      isLoading.value = false;
    }
  };

  const pendingSpbCount = computed(
    () => transaksiKeluar.value.filter((t) => t.status === 'pending').length
  );

  return {
    barangList,
    kategoriList,
    satuanList,
    lokasiList,
    timList,
    transaksiMasuk,
    transaksiKeluar,
    isLoading,
    pendingSpbCount,
    fetchMasterAll,
    fetchAll,
  };
}
