import type { UserProfile } from '~/types/inventory';

const USER_STORAGE_KEY = 'siguda_user';

export function useAuth() {
  const user = useState<UserProfile | null>('siguda_current_user', () => null);
  const authReady = useState<boolean>('siguda_auth_ready', () => false);

  const loadFromStorage = (): UserProfile | null => {
    if (!import.meta.client) return null;
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY) || localStorage.getItem('sipersedia_user');
      if (raw) {
        const parsed = JSON.parse(raw) as UserProfile;
        user.value = parsed;
        return parsed;
      }
    } catch {}
    user.value = null;
    return null;
  };

  const saveSession = (profile: UserProfile) => {
    user.value = profile;
    if (import.meta.client) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
      localStorage.removeItem('sipersedia_user');
    }
  };

  const login = async (usernameOrEmail: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const input = usernameOrEmail.trim().toLowerCase();
    const pass = password.trim();
    if (!input || !pass) {
      return { ok: false, error: 'Email/Username dan kata sandi wajib diisi.' };
    }

    const authEmail = input.includes('@')
      ? input
      : input === 'admin' || input === 'gudang'
      ? 'admin@pln.co.id'
      : input === 'pegawai' || input === 'user'
      ? 'pegawai@pln.co.id'
      : `${input}@pln.co.id`;

    const supabase = useSupabase();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: pass,
    });

    if (authError || !authData?.user) {
      return { ok: false, error: 'Email/Username atau kata sandi tidak valid. Silakan periksa kembali.' };
    }

    const authUser = authData.user;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profile && profile.is_active === false) {
      await supabase.auth.signOut();
      return { ok: false, error: 'Akun ini sedang dinonaktifkan. Hubungi Administrator Gudang.' };
    }

    const role = profile?.role === 'admin' || authUser.user_metadata?.role === 'admin' ? 'admin' : 'user';
    const sessionUser: UserProfile = {
      id: authUser.id,
      name:
        profile?.name ||
        authUser.user_metadata?.name ||
        (role === 'admin' ? 'Admin Gudang PLN' : 'Pegawai PLN'),
      email: profile?.email || authUser.email || authEmail,
      role,
      bidang: profile?.bidang || authUser.user_metadata?.bidang || '',
      nip: authUser.user_metadata?.nip || '',
      phone: profile?.phone || '',
      avatar_url: profile?.avatar_url || null,
      is_active: true,
    };

    saveSession(sessionUser);
    authReady.value = true;
    return { ok: true };
  };

  const logout = async () => {
    try {
      const supabase = useSupabase();
      await supabase.auth.signOut();
    } catch {}
    user.value = null;
    if (import.meta.client) {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem('sipersedia_user');
    }
    await navigateTo('/login');
  };

  const ensureLoaded = () => {
    if (!authReady.value && import.meta.client) {
      loadFromStorage();
      authReady.value = true;
    }
    return user.value;
  };

  return {
    user,
    authReady,
    isAdmin: computed(() => user.value?.role === 'admin'),
    login,
    logout,
    saveSession,
    ensureLoaded,
  };
}
