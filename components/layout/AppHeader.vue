<script setup lang="ts">
import { Menu, Search, ChevronDown, LogOut, Settings, Users, X } from 'lucide-vue-next';

const emit = defineEmits<{ toggleMobile: [] }>();

const { user, isAdmin, logout } = useAuth();
const { config } = useInstansi();

const searchQuery = ref('');
const menuOpen = ref(false);
const menuRef = ref<HTMLElement | null>(null);

const initials = computed(() => {
  const name = user.value?.name || 'PLN';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
});

const handleSearch = () => {
  const q = searchQuery.value.trim();
  if (!q) return;
  navigateTo(`/barang?search=${encodeURIComponent(q)}`);
};

const onClickOutside = (e: MouseEvent) => {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    menuOpen.value = false;
  }
};

onMounted(() => document.addEventListener('mousedown', onClickOutside));
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside));
</script>

<template>
  <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 no-print">
    <!-- Left: mobile button + search -->
    <div class="flex items-center gap-3 flex-1 min-w-0">
      <button
        type="button"
        aria-label="Buka navigasi"
        class="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        @click="emit('toggleMobile')"
      >
        <Menu class="w-5 h-5 pointer-events-none" />
      </button>

      <div class="hidden xl:flex items-center gap-2.5 pr-3 border-r border-slate-200">
        <img src="/images/pln/logo-pln-ip.png" alt="PLN Indonesia Power" class="h-6 w-auto object-contain" />
      </div>

      <form
        class="hidden sm:flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2 w-full max-w-xs md:max-w-sm border border-slate-200 focus-within:border-pln-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-pln-blue/15 transition-all"
        @submit.prevent="handleSearch"
      >
        <Search class="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari barang atau cek stok..."
          class="bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none w-full"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="text-slate-400 hover:text-slate-600 cursor-pointer"
          @click="searchQuery = ''"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </form>
    </div>

    <!-- Right: role tag + profile dropdown -->
    <div class="flex items-center gap-3">
      <span
        class="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border"
        :class="
          isAdmin
            ? 'bg-pln-blue-light text-pln-blue-dark border-pln-blue/20'
            : 'bg-pln-yellow-soft text-amber-800 border-pln-yellow/60'
        "
      >
        <span
          class="w-1.5 h-1.5 rounded-full"
          :class="isAdmin ? 'bg-pln-blue' : 'bg-amber-500'"
        />
        {{ isAdmin ? 'Administrator' : 'Pegawai PLN' }}
      </span>

      <div ref="menuRef" class="relative">
        <button
          type="button"
          class="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
          @click="menuOpen = !menuOpen"
        >
          <div class="w-8 h-8 rounded-xl bg-pln-blue text-white text-xs font-bold flex items-center justify-center overflow-hidden">
            <img
              v-if="user?.avatar_url"
              :src="user.avatar_url"
              :alt="user.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ initials }}</span>
          </div>
          <div class="hidden sm:block text-left leading-tight">
            <p class="text-xs font-bold text-slate-800">{{ user?.name || 'Pengguna' }}</p>
            <p class="text-[11px] text-slate-400 truncate max-w-[140px]">
              {{ user?.bidang || config.kode_unit }}
            </p>
          </div>
          <ChevronDown class="w-4 h-4 text-slate-400 hidden sm:block" />
        </button>

        <div
          v-if="menuOpen"
          class="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50"
        >
          <div class="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <p class="text-sm font-bold text-slate-900 truncate">{{ user?.name }}</p>
            <p class="text-xs text-slate-500 truncate">{{ user?.email }}</p>
          </div>

          <div class="p-1.5 space-y-0.5">
            <NuxtLink
              to="/pengaturan"
              class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              @click="menuOpen = false"
            >
              <Settings class="w-4 h-4 text-slate-400" />
              <span>Profil &amp; Pengaturan</span>
            </NuxtLink>
            <NuxtLink
              v-if="isAdmin"
              to="/users"
              class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              @click="menuOpen = false"
            >
              <Users class="w-4 h-4 text-slate-400" />
              <span>Manajemen User</span>
            </NuxtLink>
          </div>

          <div class="p-1.5 border-t border-slate-100">
            <button
              type="button"
              class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 text-left cursor-pointer"
              @click="logout"
            >
              <LogOut class="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
