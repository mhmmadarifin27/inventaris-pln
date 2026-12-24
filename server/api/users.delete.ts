import { getServiceSupabase } from '../utils/supabase';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const id = String(query.id || '').trim();
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Parameter id wajib diisi.' });

  const supabase = getServiceSupabase();
  await supabase.from('profiles').delete().eq('id', id);
  const { error } = await supabase.auth.admin.deleteUser(id);
  if (error) throw createError({ statusCode: 400, statusMessage: error.message });

  return { success: true };
});
