import { getServiceSupabase } from '../utils/supabase';

const CONFIG_BULAN = 1;
const CONFIG_TAHUN = 0;

export default defineEventHandler(async () => {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('laporan_bulanan')
    .select('data_rekapitulasi')
    .eq('bulan', CONFIG_BULAN)
    .eq('tahun', CONFIG_TAHUN)
    .maybeSingle();

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { data: data?.data_rekapitulasi?.instansi_config || null };
});
