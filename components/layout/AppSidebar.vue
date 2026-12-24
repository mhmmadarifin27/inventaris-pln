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
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Home,
  ChevronsUpDown,
  ChevronDown,
  LogOut,
  Database,
  ArrowLeftRight,
  BarChart3,
  Shield,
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
const { user, isAdmin, logout } = useAuth();
const { config } = useInstansi();

const profileMenuOpen = ref(false);
const profileRef = ref<HTMLElement | null>(null);
const openGroups = ref<Record<string, boolean>>({
  master: true,
  transaksi: true,
  laporan: false,
  sistem: false,
});

const initials = computed(() => {
  const name = user.value?.name || 'PLN';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
});

interface NavItem {
  label: string;
  to: string;
  icon: any;
  hasBadge?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  icon: any;
  items: NavItem[];
}

const adminGroups: NavGroup[] = [
  {
    id: 'master',
    label: 'Master Data',
    icon: Database,
    items: [
      { label: 'Data Barang', to: '/barang', icon: Package },
      { label: 'Kategori', to: '/kategori', icon: Tags },
      { label: 'Satuan', to: '/satuan', icon: Ruler },
      { label: 'Lokasi', to: '/lokasi', icon: MapPin },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: ArrowLeftRight,
    items: [
      { label: 'Barang Masuk', to: '/transaksi-masuk', icon: ArrowDownToLine },
      { label: 'Pengeluaran / SPB', to: '/transaksi-keluar', icon: ArrowUpFromLine, hasBadge: true },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: BarChart3,
    items: [
      { label: 'Laporan Persediaan', to: '/laporan', icon: FileBarChart },
      { label: 'Kartu Kendali', to: '/kartu-kendali', icon: ClipboardList },
    ],
  },
  {
    id: 'sistem',
    label: 'Sistem',
    icon: Shield,
    items: [
      { label: 'Manajemen User', to: '/users', icon: Users },
      { label: 'Pengaturan', to: '/pengaturan', icon: Settings },
    ],
  },
];

const userItems: NavItem[] = [
  { label: 'Beranda', to: '/dashboard', icon: Home },
  { label: 'Katalog & Stok', to: '/barang', icon: Package },
  { label: 'Permintaan Barang', to: '/transaksi-keluar', icon: ArrowUpFromLine },
  { label: 'Pengaturan & Profil', to: '/pengaturan', icon: Settings },
];

const allCollapsedItems = computed<NavItem[]>(() => {
  if (props.userRole !== 'admin') return userItems;
  return [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    ...adminGroups.flatMap((g) => g.items),
  ];
});

const isGroupActive = (g: NavGroup) => g.items.some((i) => i.to === route.path);

const toggleGroup = (id: string) => {
  openGroups.value[id] = !openGroups.value[id];
};

watch(
  () => route.path,
  (path) => {
    profileMenuOpen.value = false;
    for (const g of adminGroups) {
      if (g.items.some((i) => i.to === path)) openGroups.value[g.id] = true;
    }
  },
  { immediate: true }
);

const onClickOutside = (e: MouseEvent) => {
  if (profileRef.value && !profileRef.value.contains(e.target as Node)) {
    profileMenuOpen.value = false;
  }
};

onMounted(() => document.addEventListener('mousedown', onClickOutside));
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside));
</script>

<template>
  <!-- Mobile backdrop -->
  <div
    v-if="props.mobileOpen"
    aria-hidden="true"
    class="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-40 lg:hidden"
    @click="emit('closeMobile')"
  />

  <aside
    class="fixed top-0 left-0 h-full z-50 bg-gradient-to-b from-white via-[#F9FCFF] to-[#EFF6FC] shadow-[4px_0_24px_-12px_rgba(0,43,91,0.10)] transition-all duration-200 flex flex-col select-none no-print"
    :class="[
      props.collapsed ? 'w-[74px]' : 'w-[258px]',
      props.mobileOpen
        ? 'translate-x-0 pointer-events-auto'
        : '-translate-x-full pointer-events-none lg:translate-x-0 lg:pointer-events-auto',
    ]"
  >
    <!-- Opsi A Header: Biru PLN + Strip Kuning -->
    <div class="bg-pln-blue-dark text-white flex-shrink-0">
      <div
        class="h-16 px-3.5 flex items-center gap-2"
        :class="props.collapsed ? 'justify-center' : 'justify-between'"
      >
        <div v-if="!props.collapsed" class="flex items-center justify-between flex-1 min-w-0">
          <NuxtLink to="/dashboard" class="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/pln/logo-siguda.svg"
              alt="Logo SIGUDA"
              class="w-9 h-9 rounded-xl shadow-sm flex-shrink-0"
            />
            <div class="min-w-0">
              <p class="text-[15px] font-extrabold tracking-tight text-white leading-none truncate">
                {{ config.nama_aplikasi }}
              </p>
              <p class="text-[10px] font-semibold text-sky-200 uppercase tracking-wider mt-1 truncate">
                {{ config.kode_unit }}
              </p>
            </div>
          </NuxtLink>

          <button
            type="button"
            title="Ciutkan Sidebar"
            class="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-sky-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            @click="emit('toggleCollapse')"
          >
            <PanelLeftClose class="w-4 h-4 pointer-events-none" />
          </button>
        </div>

        <button
          v-else
          type="button"
          title="Luaskan Sidebar"
          class="w-10 h-10 rounded-xl bg-white/15 text-pln-yellow hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          @click="emit('toggleCollapse')"
        >
          <PanelLeftOpen class="w-4 h-4 pointer-events-none" />
        </button>

        <button
          type="button"
          aria-label="Tutup menu"
          class="lg:hidden p-1.5 rounded-lg text-sky-200 hover:text-white hover:bg-white/15 flex-shrink-0 cursor-pointer"
          @click="emit('closeMobile')"
        >
          <X class="w-5 h-5 pointer-events-none" />
        </button>
      </div>
      <div class="h-[3px] w-full bg-pln-yellow" />
    </div>

    <!-- Navigation -->
    <nav class="flex-1 min-h-0 overflow-y-auto py-3 px-2.5 space-y-1 border-r border-slate-200/90">
      <!-- Collapsed icon-only mode -->
      <template v-if="props.collapsed">
        <NuxtLink
          v-for="item in allCollapsedItems"
          :key="item.to"
          :to="item.to"
          :title="item.label"
          class="flex items-center justify-center py-2 rounded-xl transition-colors relative cursor-pointer"
          :class="
            route.path === item.to
              ? 'bg-pln-blue text-white shadow-sm'
              : 'text-slate-500 hover:bg-pln-blue-light/80 hover:text-pln-blue'
          "
          @click="emit('closeMobile')"
        >
          <component
            :is="item.icon"
            class="w-[18px] h-[18px] pointer-events-none"
            :class="route.path === item.to ? 'text-pln-yellow' : ''"
          />
          <span
            v-if="item.hasBadge && props.pendingCount > 0"
            class="absolute -top-0.5 right-1 bg-pln-yellow text-slate-900 text-[9px] font-extrabold rounded-full min-w-[16px] h-[16px] px-1 flex items-center justify-center pointer-events-none"
          >
            {{ props.pendingCount }}
          </span>
        </NuxtLink>
      </template>

      <!-- Expanded Admin Dropdown (Accordion) mode -->
      <template v-else-if="props.userRole === 'admin'">
        <NuxtLink
          to="/dashboard"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer group"
          :class="
            route.path === '/dashboard'
              ? 'bg-pln-blue text-white font-semibold shadow-sm shadow-pln-blue/25'
              : 'text-slate-700 hover:bg-white hover:text-pln-blue font-medium'
          "
          @click="emit('closeMobile')"
        >
          <LayoutDashboard
            class="w-4 h-4 flex-shrink-0 pointer-events-none"
            :class="route.path === '/dashboard' ? 'text-pln-yellow' : 'text-slate-400 group-hover:text-pln-blue'"
          />
          <span class="truncate pointer-events-none">Dashboard</span>
        </NuxtLink>

        <div v-for="group in adminGroups" :key="group.id" class="pt-1">
          <button
            type="button"
            class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer"
            :class="
              isGroupActive(group)
                ? 'bg-pln-blue-light text-pln-blue-dark'
                : 'text-slate-700 hover:bg-white/90 hover:text-pln-blue'
            "
            @click="toggleGroup(group.id)"
          >
            <span class="flex items-center gap-2.5 min-w-0">
              <component
                :is="group.icon"
                class="w-4 h-4 flex-shrink-0 pointer-events-none"
                :class="isGroupActive(group) ? 'text-pln-blue' : 'text-slate-400'"
              />
              <span class="truncate">{{ group.label }}</span>
            </span>
            <span class="flex items-center gap-1.5">
              <span
                v-if="group.id === 'transaksi' && props.pendingCount > 0 && !openGroups[group.id]"
                class="bg-pln-yellow text-slate-900 text-[10px] font-extrabold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center"
              >
                {{ props.pendingCount }}
              </span>
              <ChevronDown
                class="w-4 h-4 text-slate-400 transition-transform duration-200 pointer-events-none"
                :class="openGroups[group.id] ? 'rotate-180 text-pln-blue' : ''"
              />
            </span>
          </button>

          <div
            v-show="openGroups[group.id]"
            class="mt-1 ml-3.5 pl-2.5 border-l-2 border-pln-blue/15 space-y-0.5"
          >
            <NuxtLink
              v-for="item in group.items"
              :key="item.to"
              :to="item.to"
              class="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[12.5px] transition-all cursor-pointer group"
              :class="
                route.path === item.to
                  ? 'bg-pln-blue text-white font-semibold shadow-sm shadow-pln-blue/20'
                  : 'text-slate-600 hover:bg-white hover:text-pln-blue font-medium'
              "
              @click="emit('closeMobile')"
            >
              <component
                :is="item.icon"
                class="w-3.5 h-3.5 flex-shrink-0 pointer-events-none"
                :class="route.path === item.to ? 'text-pln-yellow' : 'text-slate-400 group-hover:text-pln-blue'"
              />
              <span class="truncate pointer-events-none">{{ item.label }}</span>
              <span
                v-if="item.hasBadge && props.pendingCount > 0"
                class="ml-auto bg-pln-yellow text-slate-900 text-[10px] font-extrabold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center pointer-events-none"
              >
                {{ props.pendingCount }}
              </span>
            </NuxtLink>
          </div>
        </div>
      </template>

      <!-- Expanded Pegawai mode -->
      <template v-else>
        <NuxtLink
          v-for="item in userItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer group"
          :class="
            route.path === item.to
              ? 'bg-pln-blue text-white font-semibold shadow-sm'
              : 'text-slate-700 hover:bg-white hover:text-pln-blue font-medium'
          "
          @click="emit('closeMobile')"
        >
          <component
            :is="item.icon"
            class="w-4 h-4 flex-shrink-0 pointer-events-none"
            :class="route.path === item.to ? 'text-pln-yellow' : 'text-slate-400 group-hover:text-pln-blue'"
          />
          <span class="truncate pointer-events-none">{{ item.label }}</span>
        </NuxtLink>
      </template>
    </nav>

    <!-- Bottom User Account Card with Drop-Up Menu -->
    <div ref="profileRef" class="p-2.5 border-t border-r border-slate-200/80 bg-white/70 flex-shrink-0 relative">
      <div
        v-if="profileMenuOpen"
        class="absolute z-[60] bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
        :class="props.collapsed ? 'left-full bottom-2 ml-2.5 w-60' : 'bottom-full left-2.5 right-2.5 mb-2'"
      >
        <div class="px-3.5 py-3 border-b border-slate-100 bg-slate-50/80">
          <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name || 'Pengguna' }}</p>
          <p class="text-[11px] text-slate-500 truncate mt-0.5">{{ user?.email }}</p>
        </div>

        <div class="p-1.5 space-y-0.5">
          <NuxtLink
            to="/pengaturan"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-pln-blue transition-colors"
            @click="profileMenuOpen = false; emit('closeMobile')"
          >
            <Settings class="w-4 h-4 text-slate-400" />
            <span>Profil &amp; Pengaturan</span>
          </NuxtLink>
          <NuxtLink
            v-if="isAdmin"
            to="/users"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-pln-blue transition-colors"
            @click="profileMenuOpen = false; emit('closeMobile')"
          >
            <Users class="w-4 h-4 text-slate-400" />
            <span>Manajemen User</span>
          </NuxtLink>
        </div>

        <div class="p-1.5 border-t border-slate-100">
          <button
            type="button"
            class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 text-left transition-colors cursor-pointer"
            @click="logout"
          >
            <LogOut class="w-4 h-4" />
            <span>Keluar dari Sistem</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        :title="props.collapsed ? (user?.name || 'Akun') : undefined"
        class="w-full flex items-center gap-2.5 p-2 rounded-xl border transition-all cursor-pointer text-left"
        :class="[
          props.collapsed ? 'justify-center' : 'justify-between',
          profileMenuOpen
            ? 'bg-pln-blue-light border-pln-blue/30'
            : 'bg-white border-slate-200/80 hover:border-pln-blue/40 hover:bg-pln-blue-light/40',
        ]"
        @click="profileMenuOpen = !profileMenuOpen"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-pln-blue text-white text-xs font-bold flex items-center justify-center overflow-hidden flex-shrink-0 ring-2 ring-pln-yellow/70">
            <img
              v-if="user?.avatar_url"
              :src="user.avatar_url"
              :alt="user.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ initials }}</span>
          </div>
          <div v-if="!props.collapsed" class="min-w-0 leading-tight">
            <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name || 'Pengguna' }}</p>
            <p class="text-[11px] text-slate-500 truncate mt-0.5">
              {{ user?.bidang || config.kode_unit }}
            </p>
          </div>
        </div>
        <ChevronsUpDown v-if="!props.collapsed" class="w-4 h-4 text-slate-400 flex-shrink-0 pointer-events-none" />
      </button>
    </div>
  </aside>
</template>
