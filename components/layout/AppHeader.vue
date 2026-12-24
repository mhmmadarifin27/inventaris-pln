<script setup lang="ts">
import { Menu, Search, X, Bell, AlertTriangle, Clock, CalendarDays } from 'lucide-vue-next';
import { getStokStatus } from '~/utils/format';

const emit = defineEmits<{ toggleMobile: [] }>();

const { barangList, pendingSpbCount } = useInventory();

const searchQuery = ref('');
const mobileSearchOpen = ref(false);
const notifOpen = ref(false);
const notifRef = ref<HTMLElement | null>(null);

const lowStockCount = computed(
  () => barangList.value.filter((b) => getStokStatus(b.stok, b.stok_minimum) !== 'aman').length
);

const totalNotif = computed(() => pendingSpbCount.value + lowStockCount.value);

const todayLabel = computed(() =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date())
);

const handleSearch = () => {
  const q = searchQuery.value.trim();
  if (!q) return;
  navigateTo(`/barang?search=${encodeURIComponent(q)}`);
};

const onClickOutside = (e: MouseEvent) => {
  if (notifRef.value && !notifRef.value.contains(e.target as Node)) {
    notifOpen.value = false;
  }
};

onMounted(() => document.addEventListener('mousedown', onClickOutside));
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside));
</script>

<template>
  <header class="sticky top-0 z-30 bg-pln-blue-dark text-white no-print">
    <div class="h-16 flex items-center justify-between px-4 lg:px-6">
      <!-- Left: mobile menu + PLN IP logo + search -->
      <div class="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          aria-label="Buka navigasi"
          class="lg:hidden p-2 rounded-xl text-sky-100 hover:bg-white/15 transition-colors cursor-pointer"
          @click="emit('toggleMobile')"
        >
          <Menu class="w-5 h-5 pointer-events-none" />
        </button>

        <div class="sm:hidden flex items-center gap-2 min-w-0">
          <img src="/images/pln/logo-siguda.svg" alt="SIGUDA" class="w-7 h-7 rounded-lg flex-shrink-0" />
          <span class="text-sm font-extrabold tracking-tight text-white truncate">SIGUDA</span>
        </div>

        <div class="hidden sm:flex items-center px-2.5 py-1.5 rounded-xl bg-white shadow-xs flex-shrink-0">
          <img
            src="/images/pln/logo-pln-ip.png"
            alt="PLN Indonesia Power"
            class="h-5 w-auto object-contain"
          />
        </div>

        <form
          class="hidden sm:flex items-center gap-2 bg-white/12 rounded-xl px-3.5 py-2 w-full max-w-xs md:max-w-sm border border-white/20 focus-within:bg-white focus-within:border-pln-yellow transition-all group"
          @submit.prevent="handleSearch"
        >
          <Search class="w-4 h-4 text-sky-200 group-focus-within:text-pln-blue flex-shrink-0" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari barang atau cek stok..."
            class="bg-transparent text-xs text-white placeholder:text-sky-200/80 group-focus-within:text-slate-800 group-focus-within:placeholder:text-slate-400 focus:outline-none w-full"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="text-sky-200 group-focus-within:text-slate-500 cursor-pointer"
            @click="searchQuery = ''"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      <!-- Right: Mobile Search + Tanggal + Lonceng Notifikasi -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          aria-label="Cari barang"
          class="sm:hidden p-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          @click="mobileSearchOpen = !mobileSearchOpen"
        >
          <Search class="w-4 h-4 pointer-events-none" />
        </button>

        <div class="hidden md:flex items-center gap-1.5 text-xs font-medium text-sky-100 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
          <CalendarDays class="w-3.5 h-3.5 text-pln-yellow" />
          <span>{{ todayLabel }}</span>
        </div>

        <div ref="notifRef" class="relative">
          <button
            type="button"
            aria-label="Notifikasi gudang"
            class="relative p-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            @click="notifOpen = !notifOpen"
          >
            <Bell class="w-4 h-4 pointer-events-none" />
            <span
              v-if="totalNotif > 0"
              class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-pln-yellow text-slate-900 text-[10px] font-extrabold flex items-center justify-center shadow-xs pointer-events-none"
            >
              {{ totalNotif }}
            </span>
          </button>

          <div
            v-if="notifOpen"
            class="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50"
          >
            <div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <p class="text-xs font-bold text-slate-900">Notifikasi Gudang</p>
              <span class="text-[11px] font-semibold text-pln-blue">{{ totalNotif }} aktif</span>
            </div>

            <div class="p-2 space-y-1">
              <NuxtLink
                to="/transaksi-keluar"
                class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                @click="notifOpen = false"
              >
                <div class="w-8 h-8 rounded-lg bg-pln-blue-light text-pln-blue flex items-center justify-center flex-shrink-0">
                  <Clock class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-slate-800">{{ pendingSpbCount }} SPB Menunggu</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Permintaan barang perlu diverifikasi</p>
                </div>
              </NuxtLink>

              <NuxtLink
                to="/barang?filter=rendah"
                class="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                @click="notifOpen = false"
              >
                <div class="w-8 h-8 rounded-lg bg-pln-yellow-soft text-amber-600 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-slate-800">{{ lowStockCount }} Stok Menipis / Habis</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Segera cek barang di batas minimum</p>
                </div>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Mobile expandable search bar -->
    <div v-if="mobileSearchOpen" class="sm:hidden px-4 pb-3">
      <form
        class="flex items-center gap-2 bg-white rounded-xl px-3.5 py-2 border border-pln-yellow"
        @submit.prevent="handleSearch(); mobileSearchOpen = false"
      >
        <Search class="w-4 h-4 text-pln-blue flex-shrink-0" />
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
    <!-- Strip kuning menyambung mulus dengan header sidebar -->
    <div class="h-[3px] w-full bg-pln-yellow" />
  </header>
</template>
