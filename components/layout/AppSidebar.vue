<script setup lang="ts">
import {
  LayoutDashboard,
  Package,
  Tags,
  Ruler,
  MapPin,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileBarChart,
  ClipboardList,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Home,
} from 'lucide-vue-next';

const props = defineProps<{
  collapsed: boolean;
  mobileOpen: boolean;
  userRole: 'admin' | 'user';
  pendingCount: number;
}>();

const emit = defineEmits<{
  toggleCollapse: [];
  closeMobile: [];
}>();

const route = useRoute();
const { config } = useInstansi();

interface NavItem {
  label: string;
  to: string;
  icon: any;
  hasBadge?: boolean;
}

const navSections = computed(() => {
  if (props.userRole === 'admin') {
    return [
      {
        title: 'UTAMA',
        items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }] as NavItem[],
      },
      {
        title: 'MASTER DATA',
        items: [
          { label: 'Data Barang', to: '/barang', icon: Package },
          { label: 'Kategori', to: '/kategori', icon: Tags },
          { label: 'Satuan', to: '/satuan', icon: Ruler },
          { label: 'Lokasi', to: '/lokasi', icon: MapPin },
        ] as NavItem[],
      },
      {
        title: 'TRANSAKSI',
        items: [
          { label: 'Barang Masuk', to: '/transaksi-masuk', icon: ArrowDownToLine },
          { label: 'Pengeluaran / SPB', to: '/transaksi-keluar', icon: ArrowUpFromLine, hasBadge: true },
        ] as NavItem[],
      },
      {
        title: 'LAPORAN',
        items: [
          { label: 'Laporan Persediaan', to: '/laporan', icon: FileBarChart },
          { label: 'Kartu Kendali', to: '/kartu-kendali', icon: ClipboardList },
        ] as NavItem[],
      },
      {
        title: 'SISTEM',
        items: [
          { label: 'Manajemen User', to: '/users', icon: Users },
          { label: 'Pengaturan', to: '/pengaturan', icon: Settings },
        ] as NavItem[],
      },
    ];
  }

  return [
    {
      title: 'UTAMA',
      items: [
        { label: 'Beranda', to: '/dashboard', icon: Home },
        { label: 'Katalog & Stok', to: '/barang', icon: Package },
      ] as NavItem[],
    },
    {
      title: 'PERMINTAAN',
      items: [{ label: 'Permintaan Barang', to: '/transaksi-keluar', icon: ArrowUpFromLine }] as NavItem[],
    },
    {
      title: 'AKUN',
      items: [{ label: 'Pengaturan & Profil', to: '/pengaturan', icon: Settings }] as NavItem[],
    },
  ];
});
</script>

<template>
  <!-- Mobile backdrop -->
  <div
    v-if="props.mobileOpen"
    aria-hidden="true"
    class="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
    @click="emit('closeMobile')"
  />

  <aside
    class="fixed top-0 left-0 h-full z-50 bg-white border-r border-slate-200 transition-all duration-200 flex flex-col select-none no-print"
    :class="[
      props.collapsed ? 'w-[74px]' : 'w-[256px]',
      props.mobileOpen
        ? 'translate-x-0 pointer-events-auto'
        : '-translate-x-full pointer-events-none lg:translate-x-0 lg:pointer-events-auto',
    ]"
  >
    <!-- Brand header (Clean Putih x Biru x Kuning) -->
    <div
      class="h-16 px-4 border-b border-slate-100 flex items-center flex-shrink-0 gap-2"
      :class="props.collapsed ? 'justify-center' : 'justify-between'"
    >
      <div v-if="!props.collapsed" class="flex items-center justify-between flex-1 min-w-0">
        <NuxtLink to="/dashboard" class="flex items-center gap-2.5 min-w-0">
          <span class="w-1.5 h-7 rounded-full bg-pln-yellow flex-shrink-0" />
          <div class="min-w-0">
            <p class="text-base font-extrabold tracking-tight text-pln-blue-dark leading-none truncate">
              {{ config.nama_aplikasi }}
            </p>
            <p class="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1 truncate">
              {{ config.kode_unit }}
            </p>
          </div>
        </NuxtLink>

        <button
          type="button"
          title="Ciutkan Menu"
          class="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-pln-blue hover:bg-pln-blue-light transition-colors cursor-pointer"
          @click="emit('toggleCollapse')"
        >
          <ChevronLeft class="w-4 h-4 pointer-events-none" />
        </button>
      </div>

      <button
        v-else
        type="button"
        title="Luaskan Menu"
        class="w-10 h-10 rounded-xl bg-pln-blue-light text-pln-blue hover:bg-pln-blue hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        @click="emit('toggleCollapse')"
      >
        <ChevronRight class="w-5 h-5 pointer-events-none" />
      </button>

      <button
        type="button"
        aria-label="Tutup menu"
        class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex-shrink-0 cursor-pointer"
        @click="emit('closeMobile')"
      >
        <X class="w-5 h-5 pointer-events-none" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 min-h-0 overflow-y-auto py-2.5 px-2.5 space-y-2">
      <div v-for="(section, idx) in navSections" :key="section.title">
        <p
          v-if="!props.collapsed"
          class="px-3 py-1 text-[10px] font-bold text-slate-400 tracking-widest uppercase"
        >
          {{ section.title }}
        </p>
        <div v-else-if="idx > 0" class="mx-3 my-1.5 border-t border-slate-100" />

        <div class="space-y-0.5">
          <NuxtLink
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            :title="props.collapsed ? item.label : undefined"
            class="flex items-center gap-3 rounded-xl text-[13px] transition-colors relative cursor-pointer"
            :class="[
              props.collapsed ? 'px-0 py-2 justify-center' : 'px-3 py-2',
              route.path === item.to
                ? 'bg-pln-blue-light text-pln-blue-dark font-bold'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium',
            ]"
            @click="emit('closeMobile')"
          >
            <span
              v-if="route.path === item.to"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-pln-yellow pointer-events-none"
            />
            <component
              :is="item.icon"
              class="flex-shrink-0 pointer-events-none"
              :class="[
                props.collapsed ? 'w-5 h-5' : 'w-[17px] h-[17px]',
                route.path === item.to ? 'text-pln-blue' : 'text-slate-400',
              ]"
            />
            <span v-if="!props.collapsed" class="truncate pointer-events-none">{{ item.label }}</span>
            <span
              v-if="item.hasBadge && props.pendingCount > 0"
              class="bg-pln-yellow text-slate-900 text-[10px] font-extrabold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center pointer-events-none"
              :class="props.collapsed ? 'absolute -top-0.5 right-1' : 'ml-auto'"
            >
              {{ props.pendingCount }}
            </span>
          </NuxtLink>
        </div>
      </div>
    </nav>

    <!-- Bottom Role Pill -->
    <div class="px-3 py-2.5 border-t border-slate-100 flex-shrink-0">
      <div
        v-if="!props.collapsed"
        class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
      >
        <div class="flex items-center gap-2 min-w-0">
          <span
            class="w-2 h-2 rounded-full flex-shrink-0"
            :class="props.userRole === 'admin' ? 'bg-pln-blue' : 'bg-pln-yellow'"
          />
          <span class="text-[11px] font-bold text-slate-700 truncate">
            {{ props.userRole === 'admin' ? 'Admin Gudang' : 'Pegawai PLN' }}
          </span>
        </div>
        <img src="/images/pln/logo-pln-ip.png" alt="PLN IP" class="h-4 w-auto object-contain" />
      </div>
      <div v-else class="flex justify-center py-1">
        <span
          class="w-2.5 h-2.5 rounded-full"
          :class="props.userRole === 'admin' ? 'bg-pln-blue' : 'bg-pln-yellow'"
          :title="props.userRole === 'admin' ? 'Admin Gudang' : 'Pegawai PLN'"
        />
      </div>
    </div>
  </aside>
</template>
