const env: Record<string, string | undefined> = (globalThis as any).process?.env || {};

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  modules: ['@nuxtjs/tailwindcss'],

  css: ['~/assets/css/main.css'],

  components: [
    { path: '~/components', pathPrefix: false },
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      title: 'SIGUDA — Sistem Informasi Gudang PLN Indonesia Power UBP Keramasan',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'SIGUDA (Sistem Informasi Gudang) PT PLN Indonesia Power UBP Keramasan. Kelola inventaris material & ATK, transaksi masuk/keluar, kartu kendali, dan laporan persediaan.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/images/pln/logo-siguda.svg' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    supabaseServiceRoleKey: env.NUXT_SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '',
    public: {
      supabaseUrl:
        env.NUXT_PUBLIC_SUPABASE_URL ||
        env.NEXT_PUBLIC_SUPABASE_URL ||
        'https://bmqcdvlctfujdqpinxld.supabase.co',
      supabaseAnonKey:
        env.NUXT_PUBLIC_SUPABASE_ANON_KEY ||
        env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        'sb_publishable_haCyYHJL5p4WYNoEcn_O-A_bZ7sDiN1',
      appName: 'SIGUDA',
    },
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
  },

  typescript: {
    strict: false,
    shim: false,
  },
});
