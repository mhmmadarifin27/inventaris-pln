import { getServiceSupabase, sanitizeBarangFK } from '../utils/supabase';
import { hitungNetBarang, setBaselineFallback } from '../utils/stock';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (!body?.id) {
    throw createError({ statusCode: 400, statusMessage: 'Parameter id dibutuhkan' });
  }

  const supabase = getServiceSupabase();
  const updateData: Record<string, any> = { updated_at: new Date().toISOString() };

  if (body.nama_barang) updateData.nama_barang = body.nama_barang;
  if (body.kode_barang && body.kode_barang !== '-') updateData.kode_barang = body.kode_barang;
  if (typeof body.stok_minimum === 'number') updateData.stok_minimum = body.stok_minimum;
  if (body.deskripsi !== undefined) updateData.deskripsi = body.deskripsi;
  if (body.foto_url !== undefined) updateData.foto_url = body.foto_url;

  const sanitized = await sanitizeBarangFK(supabase, body);
  if (body.id_kategori !== undefined || body.kategori !== undefined) updateData.id_kategori = sanitized.id_kategori;
  if (body.id_satuan !== undefined || body.satuan !== undefined) updateData.id_satuan = sanitized.id_satuan;
  if (body.id_lokasi !== undefined || body.lokasi !== undefined) updateData.id_lokasi = sanitized.id_lokasi;

  if (typeof body.stok === 'number') {
    const net = await hitungNetBarang(supabase, Number(body.id));
    const stokBaru = Math.max(0, body.stok);
    updateData.stok = stokBaru;
    updateData.stok_baseline = Math.max(0, stokBaru - net);
  }

  let { data, error } = await supabase
    .from('barang')
    .update(updateData)
    .eq('id', body.id)
    .select();

  if (error && updateData.stok_baseline !== undefined && String(error.message || '').toLowerCase().includes('stok_baseline')) {
    await setBaselineFallback(supabase, Number(body.id), updateData.stok_baseline);
    delete updateData.stok_baseline;
    ({ data, error } = await supabase.from('barang').update(updateData).eq('id', body.id).select());
  }

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true, data };
});
