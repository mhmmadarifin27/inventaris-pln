import { getServiceSupabase } from '../utils/supabase';
import { getBaselineFallback, uraiJumlahBarang } from '../utils/stock';

export default defineEventHandler(async () => {
  const supabase = getServiceSupabase();
  const { data: barangs, error } = await supabase
    .from('barang')
    .select('*, kategori(id, nama_kategori), satuan(id, nama_satuan), lokasi(id, nama_lokasi)')
    .order('id', { ascending: true });

  if (error) {
    throw createError({ statusCode: 400, statusMessage: error.message });
  }
  if (!barangs || barangs.length === 0) {
    return { data: [] };
  }

  const [masukRes, keluarRes, baselineFallback] = await Promise.all([
    supabase.from('transaksi_masuk').select('id_barang, jumlah, keterangan'),
    supabase.from('transaksi_keluar').select('id_barang, jumlah, status, keterangan'),
    getBaselineFallback(supabase),
  ]);

  const inMap: Record<number, number> = {};
  const outMap: Record<number, number> = {};

  for (const t of masukRes.data || []) {
    for (const it of uraiJumlahBarang(t)) {
      if (it.barangId == null) continue;
      inMap[it.barangId] = (inMap[it.barangId] || 0) + it.jumlah;
    }
  }
  for (const t of keluarRes.data || []) {
    if (t.status === 'rejected' || t.status === 'pending') continue;
    for (const it of uraiJumlahBarang(t)) {
      if (it.barangId == null) continue;
      outMap[it.barangId] = (outMap[it.barangId] || 0) + it.jumlah;
    }
  }

  const corrected = barangs.map((b: any) => {
    const totalIn = inMap[b.id] || 0;
    const totalOut = outMap[b.id] || 0;
    const hasTx = inMap[b.id] !== undefined || outMap[b.id] !== undefined;
    const hasBaseline = typeof b.stok_baseline === 'number' || baselineFallback[String(b.id)] !== undefined;

    if (hasTx || hasBaseline) {
      const baseline =
        typeof b.stok_baseline === 'number'
          ? b.stok_baseline
          : (baselineFallback[String(b.id)] ?? 0);
      const computedStock = Math.max(0, baseline + totalIn - totalOut);
      if (computedStock !== b.stok) {
        supabase.from('barang').update({ stok: computedStock }).eq('id', b.id).then();
      }
      return { ...b, stok: computedStock };
    }
    return b;
  });

  return { data: corrected };
});
