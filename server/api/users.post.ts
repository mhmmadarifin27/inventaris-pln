import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const role = body?.role === 'admin' ? 'admin' : 'user';
  const bidang = String(body?.bidang || '').trim();
  const nip = String(body?.nip || '').trim();
  const phone = String(body?.phone || '').trim();
  const avatar_url = body?.avatar_url || null;
  const is_active = body?.is_active !== false;
  const rawPass = String(body?.password || '').trim();
  const password = rawPass.length > 0 ? rawPass : 'pln123';

  if (!name || !email) {
    throw createError({ statusCode: 400, statusMessage: 'Nama lengkap dan email wajib diisi.' });
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Kata sandi minimal 6 karakter.' });
  }

  const supabase = getServiceSupabase();
  const { data: created, error: createErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role, bidang, nip },
  });

  if (createErr || !created?.user) {
    throw createError({ statusCode: 400, statusMessage: createErr?.message || 'Gagal membuat akun.' });
  }

  const nowIso = new Date().toISOString();
  const { error: profErr } = await supabase.from('profiles').upsert(
    {
      id: created.user.id,
      name,
      email,
      role,
      bidang,
      phone: phone || null,
      avatar_url,
      is_active,
      created_at: nowIso,
      updated_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (profErr) throw createError({ statusCode: 400, statusMessage: profErr.message });

  return {
    data: {
      id: created.user.id,
      name,
      nip,
      email,
      role,
      bidang,
      phone,
      avatar_url,
      is_active,
      created_at: nowIso.split('T')[0],
    },
  };
});
