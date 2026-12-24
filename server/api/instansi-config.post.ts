import { getServiceSupabase } from '../utils/supabase';

const CONFIG_BULAN = 1;
const CONFIG_TAHUN = 0;

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Payload konfigurasi tidak valid' });
  }

  const supabase = getServiceSupabase();
  const { error } = await supabase
    .from('laporan_bulanan')
    .upsert(
      { bulan: CONFIG_BULAN, tahun: CONFIG_TAHUN, data_rekapitulasi: { instansi_config: body } },
      { onConflict: 'bulan,tahun' }
    );

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true, data: body };
});
