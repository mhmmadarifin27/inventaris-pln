import { getServiceSupabase } from '../utils/supabase';
import { MASTER_CONF, mapMasterToCloud, mapMasterToLocal, type MasterTipe } from '../utils/master';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const tipe = String(body?.tipe || '') as MasterTipe;
  const conf = MASTER_CONF[tipe];
  if (!conf) {
    throw createError({ statusCode: 400, statusMessage: 'Parameter tipe tidak valid' });
  }

  const supabase = getServiceSupabase();

  // Mode edit berdasarkan ID agar bisa mengganti nama item tanpa membuat duplikat
  if (body?.id && body?.item) {
    const payload = mapMasterToCloud(tipe, body.item);
    if (!payload) throw createError({ statusCode: 400, statusMessage: 'Nama tidak boleh kosong' });
    const { data, error } = await supabase
      .from(conf.table)
      .update(payload)
      .eq('id', Number(body.id))
      .select();
    if (error) throw createError({ statusCode: 400, statusMessage: error.message });
    return { success: true, data: (data || []).map((r) => mapMasterToLocal(tipe, r)) };
  }

  const incoming: any[] =
    Array.isArray(body?.items) && body.items.length > 0
      ? body.items
      : body?.item
      ? [body.item]
      : [];

  const payloads = incoming.map((i) => mapMasterToCloud(tipe, i)).filter(Boolean);
  if (payloads.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Item tidak valid (nama kosong)' });
  }

  const { data, error } = await supabase
    .from(conf.table)
    .upsert(payloads, { onConflict: conf.nameCol })
    .select();

  if (error) throw createError({ statusCode: 400, statusMessage: error.message });
  return { success: true, data: (data || []).map((r) => mapMasterToLocal(tipe, r)) };
});
