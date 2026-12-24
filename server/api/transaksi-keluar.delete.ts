import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const supabase = getServiceSupabase();

  if (query.clear_all === 'true') {
    const { error } = await supabase.from('transaksi_keluar').delete().neq('id', 0);
    if (error) throw createError({ statusCode: 400, statusMessage: error.message });
    return { success: true };
  }

  let req = supabase.from('transaksi_keluar').delete();
  if (query.no_dokumen) req = req.eq('no_dokumen', String(query.no_dokumen));
  else if (query.id) req = req.eq('id', Number(query.id));
  else throw createError({ statusCode: 400, statusMessage: 'Parameter no_dokumen atau id dibutuhkan' });

  const { error } = await req;
  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true };
});
