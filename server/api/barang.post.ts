import { getServiceSupabase, sanitizeBarangFK } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const supabase = getServiceSupabase();

  let existing: any = null;
  if (body.id && typeof body.id === 'number') {
    const { data } = await supabase
      .from('barang')
      .select('id, stok, stok_baseline')
      .eq('id', body.id)
      .maybeSingle();
    existing = data;
  }
  if (!existing && body.kode_barang && body.kode_barang !== '-') {
    const { data } = await supabase
      .from('barang')
      .select('id, stok, stok_baseline')
      .eq('kode_barang', body.kode_barang)
      .maybeSingle();
    existing = data;
  }

  if (existing) {
    const masterUpdate: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.nama_barang) masterUpdate.nama_barang = body.nama_barang;
    if (body.kode_barang && body.kode_barang !== '-') masterUpdate.kode_barang = body.kode_barang;

    const sanitized = await sanitizeBarangFK(supabase, body);
    if (sanitized.id_kategori !== null) masterUpdate.id_kategori = sanitized.id_kategori;
    if (sanitized.id_satuan !== null) masterUpdate.id_satuan = sanitized.id_satuan;
    if (sanitized.id_lokasi !== null) masterUpdate.id_lokasi = sanitized.id_lokasi;
    if (typeof body.stok_minimum === 'number') masterUpdate.stok_minimum = body.stok_minimum;
    if (body.deskripsi !== undefined) masterUpdate.deskripsi = body.deskripsi;
    if (body.foto_url !== undefined) masterUpdate.foto_url = body.foto_url;

    const { data, error } = await supabase
      .from('barang')
      .update(masterUpdate)
      .eq('id', existing.id)
      .select();
    if (error) throw createError({ statusCode: 400, statusMessage: error.message });
    return { success: true, data };
  }

  const sanitized = await sanitizeBarangFK(supabase, body);
  const stokAwal = Math.max(0, Number(body.stok) || 0);
  const payload: Record<string, any> = {
    kode_barang: body.kode_barang,
    nama_barang: body.nama_barang,
    id_kategori: sanitized.id_kategori,
    id_satuan: sanitized.id_satuan,
    id_lokasi: sanitized.id_lokasi,
    stok: stokAwal,
    stok_baseline: stokAwal,
    stok_minimum: typeof body.stok_minimum === 'number' ? body.stok_minimum : 5,
    foto_url: body.foto_url || null,
    deskripsi: body.deskripsi || null,
    updated_at: new Date().toISOString(),
  };

  let { data, error } = await supabase
    .from('barang')
    .upsert(payload, { onConflict: 'kode_barang' })
    .select();

  if (error && String(error.message || '').toLowerCase().includes('stok_baseline')) {
    delete payload.stok_baseline;
    ({ data, error } = await supabase
      .from('barang')
      .upsert(payload, { onConflict: 'kode_barang' })
      .select());
  }

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true, data };
});
