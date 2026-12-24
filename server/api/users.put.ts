import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const id = String(body?.id || '').trim();
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID pengguna wajib disertakan.' });

  const supabase = getServiceSupabase();
  const { data: existingAuth } = await supabase.auth.admin.getUserById(id);
  const prevMeta = existingAuth?.user?.user_metadata || {};

  const authUpdate: Record<string, any> = {};
  const nextMeta: Record<string, any> = { ...prevMeta };
  let metaChanged = false;

  if (body.email !== undefined && String(body.email).trim()) {
    authUpdate.email = String(body.email).trim().toLowerCase();
    authUpdate.email_confirm = true;
  }
  if (body.name !== undefined) { nextMeta.name = String(body.name).trim(); metaChanged = true; }
  if (body.role !== undefined) { nextMeta.role = body.role === 'admin' ? 'admin' : 'user'; metaChanged = true; }
  if (body.bidang !== undefined) { nextMeta.bidang = String(body.bidang).trim(); metaChanged = true; }
  if (body.nip !== undefined) { nextMeta.nip = String(body.nip).trim(); metaChanged = true; }
  if (metaChanged) authUpdate.user_metadata = nextMeta;

  if (body.password !== undefined && String(body.password).trim().length > 0) {
    const nextPass = String(body.password).trim();
    if (nextPass.length < 6) {
      throw createError({ statusCode: 400, statusMessage: 'Kata sandi baru minimal 6 karakter.' });
    }
    authUpdate.password = nextPass;
  }

  if (Object.keys(authUpdate).length > 0) {
    const { error: authErr } = await supabase.auth.admin.updateUserById(id, authUpdate);
    if (authErr) throw createError({ statusCode: 400, statusMessage: authErr.message });
  }

  const profileUpdate: Record<string, any> = { updated_at: new Date().toISOString() };
  if (body.name !== undefined) profileUpdate.name = String(body.name).trim();
  if (body.email !== undefined && String(body.email).trim()) profileUpdate.email = String(body.email).trim().toLowerCase();
  if (body.role !== undefined) profileUpdate.role = body.role === 'admin' ? 'admin' : 'user';
  if (body.bidang !== undefined) profileUpdate.bidang = String(body.bidang).trim();
  if (body.phone !== undefined) profileUpdate.phone = String(body.phone).trim() || null;
  if (body.avatar_url !== undefined) profileUpdate.avatar_url = body.avatar_url || null;
  if (body.is_active !== undefined) profileUpdate.is_active = Boolean(body.is_active);

  if (Object.keys(profileUpdate).length > 1) {
    const { error: profErr } = await supabase.from('profiles').update(profileUpdate).eq('id', id);
    if (profErr) throw createError({ statusCode: 400, statusMessage: profErr.message });
  }

  return { success: true };
});
