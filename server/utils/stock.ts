const FALLBACK_BULAN = 12;
const FALLBACK_TAHUN = 0;

export function uraiJumlahBarang(row: any): Array<{ barangId: number | null; jumlah: number }> {
  let items: any[] = [];
  if (row.keterangan && typeof row.keterangan === 'string' && row.keterangan.startsWith('{')) {
    try {
      const parsed = JSON.parse(row.keterangan);
      if (Array.isArray(parsed.items) && parsed.items.length > 0) items = parsed.items;
    } catch {}
  }
  if (items.length === 0) {
    return [{ barangId: row.id_barang ?? null, jumlah: Number(row.jumlah) || 0 }];
  }
  return items.map((it) => ({
    barangId: it.id_barang || it.barang?.id || null,
    jumlah: Number(it.jumlah) || 0,
  }));
}

export async function hitungNetBarang(supabase: any, barangId: number): Promise<number> {
  const [masukRes, keluarRes] = await Promise.all([
    supabase.from('transaksi_masuk').select('id_barang, jumlah, keterangan'),
    supabase.from('transaksi_keluar').select('id_barang, jumlah, status, keterangan'),
  ]);

  let net = 0;
  for (const t of masukRes.data || []) {
    for (const it of uraiJumlahBarang(t)) {
      if (it.barangId === barangId) net += it.jumlah;
    }
  }
  for (const t of keluarRes.data || []) {
    if (t.status === 'rejected' || t.status === 'pending') continue;
    for (const it of uraiJumlahBarang(t)) {
      if (it.barangId === barangId) net -= it.jumlah;
    }
  }
  return net;
}

export async function getBaselineFallback(supabase: any): Promise<Record<string, number>> {
  try {
    const { data } = await supabase
      .from('laporan_bulanan')
      .select('data_rekapitulasi')
      .eq('bulan', FALLBACK_BULAN)
      .eq('tahun', FALLBACK_TAHUN)
      .maybeSingle();
    const map = data?.data_rekapitulasi?.stok_baseline;
    return map && typeof map === 'object' ? map : {};
  } catch {
    return {};
  }
}

export async function setBaselineFallback(
  supabase: any,
  barangId: number,
  baseline: number
): Promise<void> {
  let payload: any = { stok_baseline: { [String(barangId)]: baseline } };
  try {
    const existing = await getBaselineFallback(supabase);
    payload = { stok_baseline: { ...existing, [String(barangId)]: baseline } };
  } catch {}
  try {
    await supabase
      .from('laporan_bulanan')
      .upsert(
        { bulan: FALLBACK_BULAN, tahun: FALLBACK_TAHUN, data_rekapitulasi: payload },
        { onConflict: 'bulan,tahun' }
      );
  } catch {}
}
