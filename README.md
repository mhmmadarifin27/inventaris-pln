# SIGUDA — Sistem Informasi Gudang PLN Indonesia Power UBP Keramasan

Aplikasi web manajemen persediaan material & ATK berbasis **Nuxt 3 (Vue 3 + TypeScript + Tailwind CSS)** dan **Supabase (PostgreSQL + Supabase Auth)**.

## Arsitektur Folder (Modular, Semua File < 500 Baris)
- `pages/` — Halaman rute aplikasi (`login`, `dashboard`, `barang`, `kategori`, `satuan`, `lokasi`, `transaksi-masuk`, `transaksi-keluar`, `kartu-kendali`, `laporan`, `users`, `pengaturan`)
- `layouts/` — Shell layout `default.vue` (dashboard) & `auth.vue` (halaman login)
- `components/` — Komponen modular per domain (`layout/`, `ui/`, `dashboard/`, `barang/`, `master/`, `transaksi/`, `laporan/`, `users/`, `pengaturan/`)
- `composables/` — State & logika reaktif (`useAuth`, `useInstansi`, `useInventory`, `useSupabase`, `useToast`)
- `middleware/` — Proteksi rute & role (`auth.global.ts`)
- `server/` — Nitro API routes (`server/api/*.ts`) & server helpers (`server/utils/*.ts`)
- `types/` & `utils/` — Definisi TypeScript & kalkulasi stok / laporan
- `public/images/pln/` — Aset resmi PLN Indonesia Power UBP Keramasan & Danantara

## Menjalankan Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Akun Default (Terdaftar di Supabase Auth)
- **Admin**: `admin@pln.co.id` (atau `admin`) / sandi `pln123`
- **Pegawai**: `pegawai@pln.co.id` (atau `pegawai`) / sandi `pln123`
