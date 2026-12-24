const ADMIN_ONLY_ROUTES = [
  '/users',
  '/transaksi-masuk',
  '/laporan',
  '/kartu-kendali',
  '/kategori',
  '/satuan',
  '/lokasi',
];

export default defineNuxtRouteMiddleware((to) => {
  if (!import.meta.client) return;

  const { ensureLoaded } = useAuth();
  const user = ensureLoaded();

  if (to.path === '/login') {
    if (user) return navigateTo('/dashboard');
    return;
  }

  if (!user) {
    return navigateTo('/login');
  }

  if (user.role !== 'admin' && ADMIN_ONLY_ROUTES.some((r) => to.path.startsWith(r))) {
    return navigateTo('/dashboard');
  }
});
