import { getServiceSupabase } from '../utils/supabase';
import { MASTER_CONF, type MasterTipe } from '../utils/master';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const tipe = String(body?.tipe || '') as MasterTipe;
  const conf = MASTER_CONF[tipe];
  if (!conf) {
    throw createError({ statusCode: 400, statusMessage: 'Parameter tipe tidak valid' });
  }

  const supabase = getServiceSupabase();
  let query = supabase.from(conf.table).delete();

  if (body.id !== undefined && body.id !== null) query = query.eq('id', Number(body.id));
  else if (body.nama) query = query.eq(conf.nameCol, String(body.nama));
  else throw createError({ statusCode: 400, statusMessage: 'Parameter id atau nama dibutuhkan' });

  const { error } = await query;
  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true };
});
