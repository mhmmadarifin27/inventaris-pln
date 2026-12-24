import { getServiceSupabase, sanitizeBarangFK } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const supabase = getServiceSupabase();

  const items: any[] = Array.isArray(body?.items) ? body.items : [];
  let primaryIdBarang = body.id_barang || items[0]?.id_barang;

  for (const item of items) {
    const bId = item.id_barang || item.barang?.id;
    if (!bId) continue;
    const { data: existingB } = await supabase
      .from('barang')
      .select('id, stok, id_satuan')
      .eq('id', bId)
      .maybeSingle();

    if (!existingB) {
      const bInfo = item.barang || {};
      const sanitized = await sanitizeBarangFK(supabase, bInfo);
      await supabase.from('barang').upsert({
        id: bId,
        kode_barang: bInfo.kode_barang || `000${bId}`,
        nama_barang: bInfo.nama_barang || `Barang ${bId}`,
        id_kategori: sanitized.id_kategori,
        id_satuan: sanitized.id_satuan,
        id_lokasi: sanitized.id_lokasi,
        stok: 0,
        stok_minimum: typeof bInfo.stok_minimum === 'number' ? bInfo.stok_minimum : 5,
        deskripsi: bInfo.deskripsi || null,
        updated_at: new Date().toISOString(),
      });
    } else if (item.barang?.id_satuan && existingB.id_satuan !== item.barang.id_satuan) {
      await supabase
        .from('barang')
        .update({ id_satuan: item.barang.id_satuan, updated_at: new Date().toISOString() })
        .eq('id', bId);
    }
    if (!primaryIdBarang) primaryIdBarang = bId;
  }

  let docNo = String(body.no_dokumen || '').trim();
  const d = new Date(body.tanggal || new Date());
  const prefix = `BM-${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/`;

  const { data: existingDoc } = docNo
    ? await supabase.from('transaksi_masuk').select('id, no_dokumen').eq('no_dokumen', docNo).maybeSingle()
    : { data: null };

  if (!docNo || (existingDoc && String(body.id || '') !== String(existingDoc.id))) {
    const { data: allDocs } = await supabase.from('transaksi_masuk').select('no_dokumen');
    const existingSet = new Set((allDocs || []).map((x: any) => x.no_dokumen));
    let seq = 1;
    while (existingSet.has(`${prefix}${String(seq).padStart(3, '0')}`)) seq++;
    docNo = `${prefix}${String(seq).padStart(3, '0')}`;
  }

  const totalQty = items.reduce((s, i) => s + (Number(i.jumlah) || 0), 0) || Number(body.jumlah) || 1;
  const payload = {
    no_dokumen: docNo,
    id_barang: primaryIdBarang,
    jumlah: totalQty,
    tanggal: body.tanggal || new Date().toISOString().split('T')[0],
    sumber: body.sumber || 'Pembelian',
    no_surat_jalan: body.no_referensi || body.no_surat_jalan || docNo,
    harga_satuan: null,
    created_by: body.created_by || 'Admin Gudang',
    keterangan: JSON.stringify({
      note: body.keterangan || '',
      sumber: body.sumber || 'Pembelian',
      no_referensi: body.no_referensi || '',
      items,
    }),
  };

  const { data, error } = await supabase
    .from('transaksi_masuk')
    .upsert(payload, { onConflict: 'no_dokumen' })
    .select();

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });

  if (!existingDoc) {
    for (const item of items) {
      const bId = item.id_barang || item.barang?.id;
      const qty = Number(item.jumlah) || 0;
      if (bId && qty > 0) {
        const { data: bRow } = await supabase.from('barang').select('id, stok').eq('id', bId).maybeSingle();
        if (bRow) {
          await supabase
            .from('barang')
            .update({ stok: (Number(bRow.stok) || 0) + qty, updated_at: new Date().toISOString() })
            .eq('id', bId);
        }
      }
    }
  }

  return { success: true, data };
});
