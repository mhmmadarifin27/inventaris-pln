import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async () => {
  const supabase = getServiceSupabase();
  const [{ data: profilesData, error: profErr }, { data: authList, error: authErr }] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.auth.admin.listUsers({ perPage: 500 }),
  ]);

  if (profErr) throw createError({ statusCode: 400, statusMessage: profErr.message });
  if (authErr) throw createError({ statusCode: 400, statusMessage: authErr.message });

  const authMap = new Map<string, any>();
  for (const au of authList?.users || []) authMap.set(au.id, au);

  const seen = new Set<string>();
  const merged: any[] = [];

  for (const p of profilesData || []) {
    seen.add(p.id);
    const au = authMap.get(p.id);
    merged.push({
      id: p.id,
      name: p.name || au?.user_metadata?.name || p.email?.split('@')[0] || 'Pegawai PLN',
      nip: au?.user_metadata?.nip || '',
      email: p.email || au?.email || '',
      role: p.role === 'admin' ? 'admin' : 'user',
      bidang: p.bidang || au?.user_metadata?.bidang || '',
      phone: p.phone || '',
      avatar_url: p.avatar_url || null,
      is_active: p.is_active !== false,
      created_at: (p.created_at || au?.created_at || new Date().toISOString()).split('T')[0],
    });
  }

  for (const au of authList?.users || []) {
    if (seen.has(au.id)) continue;
    merged.push({
      id: au.id,
      name: au.user_metadata?.name || au.email?.split('@')[0] || 'Pegawai PLN',
      nip: au.user_metadata?.nip || '',
      email: au.email || '',
      role: au.user_metadata?.role === 'admin' ? 'admin' : 'user',
      bidang: au.user_metadata?.bidang || '',
      phone: au.phone || '',
      avatar_url: null,
      is_active: true,
      created_at: (au.created_at || new Date().toISOString()).split('T')[0],
    });
  }

  return { data: merged };
});
