import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async () => {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('transaksi_keluar')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { data: data || [] };
});
