import { getServiceSupabase } from '../utils/supabase';
import { MASTER_CONF, mapMasterToLocal, type MasterTipe } from '../utils/master';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const tipe = String(query.tipe || '') as MasterTipe;
  const conf = MASTER_CONF[tipe];
  if (!conf) {
    throw createError({ statusCode: 400, statusMessage: 'Parameter tipe tidak valid' });
  }

  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from(conf.table)
    .select('*')
    .order('id', { ascending: true });

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { data: (data || []).map((row) => mapMasterToLocal(tipe, row)) };
});
