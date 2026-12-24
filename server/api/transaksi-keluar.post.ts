import { getServiceSupabase, sanitizeBarangFK } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const supabase = getServiceSupabase();

  const items: any[] = Array.isArray(body?.items) ? body.items : [];
  let primaryIdBarang = body.id_barang || items[0]?.id_barang;

  for (const item of items) {
    const bId = item.id_barang || item.barang?.id;
    if (!bId) continue;
    const { data: existingB } = await supabase.from('barang').select('id').eq('id', bId).maybeSingle();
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
        stok: typeof bInfo.stok === 'number' ? bInfo.stok : 0,
        stok_minimum: typeof bInfo.stok_minimum === 'number' ? bInfo.stok_minimum : 5,
        deskripsi: bInfo.deskripsi || null,
        updated_at: new Date().toISOString(),
      });
    }
    if (!primaryIdBarang) primaryIdBarang = bId;
  }

  let docNo = String(body.no_dokumen || '').trim();
  const { data: existingDoc } = docNo
    ? await supabase
        .from('transaksi_keluar')
        .select('id, no_dokumen, status')
        .eq('no_dokumen', docNo)
        .maybeSingle()
    : { data: null };

  if (existingDoc) {
    const isStatusUpdate = Boolean(body.status && body.status !== existingDoc.status);
    const isSameRecord = Boolean(body.id && String(body.id) === String(existingDoc.id));
    const isForcedUpdate = Boolean(body.force_update);

    if (isStatusUpdate || isSameRecord || isForcedUpdate) {
      const updateData: Record<string, any> = {
        status: body.status || existingDoc.status,
      };
      if (body.approved_by) updateData.approved_by = body.approved_by;
      if (body.tanggal) updateData.tanggal = body.tanggal;
      if (body.nama_tim) updateData.tujuan = body.nama_tim;
      if (body.penanggung_jawab) updateData.pemohon = body.penanggung_jawab;
      if (items.length > 0) {
        updateData.jumlah = items.reduce((s, i) => s + (Number(i.jumlah) || 0), 0) || 1;
        updateData.keterangan = JSON.stringify({
          note: body.keterangan || '',
          jenis_pengeluaran: body.jenis_pengeluaran || 'habis_pakai',
          tim_pemohon: body.tim_pemohon || 'keuangan-umum',
          nama_tim: body.nama_tim || 'Keuangan, SDM & Umum',
          penanggung_jawab: body.penanggung_jawab || 'Pegawai',
          nip_pj: body.nip_pj || '-',
          items,
        });
      }

      const { data, error } = await supabase
        .from('transaksi_keluar')
        .update(updateData)
        .eq('no_dokumen', docNo)
        .select();

      if (error) throw createError({ statusCode: 400, statusMessage: error.message });
      return { success: true, data };
    }

    const { data: allDocs } = await supabase.from('transaksi_keluar').select('no_dokumen');
    const existingSet = new Set((allDocs || []).map((x: any) => x.no_dokumen));
    const d = new Date(body.tanggal || new Date());
    const prefix = `BK-${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/`;
    let seq = 1;
    while (existingSet.has(`${prefix}${String(seq).padStart(3, '0')}`)) seq++;
    docNo = `${prefix}${String(seq).padStart(3, '0')}`;
  } else if (!docNo) {
    const { data: allDocs } = await supabase.from('transaksi_keluar').select('no_dokumen');
    const existingSet = new Set((allDocs || []).map((x: any) => x.no_dokumen));
    const d = new Date(body.tanggal || new Date());
    const prefix = `BK-${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/`;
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
    tujuan: body.nama_tim || body.tujuan || 'UBP Keramasan',
    pemohon: body.penanggung_jawab || body.pemohon || 'Pegawai',
    status: body.status || 'pending',
    created_by: body.created_by || body.penanggung_jawab || 'Pegawai',
    approved_by: body.approved_by || null,
    keterangan: JSON.stringify({
      note: body.keterangan || '',
      jenis_pengeluaran: body.jenis_pengeluaran || 'habis_pakai',
      tim_pemohon: body.tim_pemohon || 'keuangan-umum',
      nama_tim: body.nama_tim || 'Keuangan, SDM & Umum',
      penanggung_jawab: body.penanggung_jawab || 'Pegawai',
      nip_pj: body.nip_pj || '-',
      items,
    }),
  };

  const { data, error } = await supabase
    .from('transaksi_keluar')
    .upsert(payload, { onConflict: 'no_dokumen' })
    .select();

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true, data };
});
