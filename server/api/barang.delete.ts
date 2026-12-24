import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const supabase = getServiceSupabase();

  if (query.clear_all === 'true') {
    const { error } = await supabase.from('barang').delete().neq('id', 0);
    if (error) throw createError({ statusCode: 400, statusMessage: error.message });
    return { success: true };
  }

  let req = supabase.from('barang').delete();
  if (query.id) req = req.eq('id', Number(query.id));
  else if (query.kode_barang) req = req.eq('kode_barang', String(query.kode_barang));
  else throw createError({ statusCode: 400, statusMessage: 'Parameter id atau kode_barang dibutuhkan' });

  const { error } = await req;
  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true };
});
