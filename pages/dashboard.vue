<script setup lang="ts">
import { ArrowDownToLine, ArrowUpFromLine, Package, RefreshCw } from 'lucide-vue-next';
import { buildMonthlySeries } from '~/utils/stock';
import { getStokStatus } from '~/utils/format';

const { user, isAdmin } = useAuth();
const { config } = useInstansi();
const { barangList, transaksiMasuk, transaksiKeluar, pendingSpbCount, isLoading, fetchAll } = useInventory();

const totalStock = computed(() =>
  barangList.value.reduce((acc, b) => acc + (Number(b.stok) || 0), 0)
);

const lowStockItems = computed(() =>
  barangList.value
    .filter((b) => getStokStatus(b.stok, b.stok_minimum) !== 'aman')
    .sort((a, b) => a.stok - b.stok)
    .slice(0, 8)
);

const monthlySeries = computed(() =>
  buildMonthlySeries(transaksiMasuk.value, transaksiKeluar.value, 6)
);

const recentSpb = computed(() => transaksiKeluar.value.slice(0, 5));
</script>

<template>
  <div class="space-y-6">
    <!-- Clean Putih x Biru x Kuning Executive Header Banner -->
    <div class="card p-6 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-1.5 h-full bg-pln-blue" />
      <div class="absolute bottom-0 left-0 w-1.5 h-1/3 bg-pln-yellow" />

      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pl-2">
        <div>
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-pln-blue-light text-pln-blue-dark text-[11px] font-bold">
            <span class="w-1.5 h-1.5 rounded-full bg-pln-yellow" />
            <span>{{ config.nama_aplikasi }} · {{ config.kode_unit }}</span>
          </div>
          <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
            Halo, {{ user?.name || 'Pengguna' }}
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            {{ config.tagline }} — {{ config.nama_instansi }} {{ config.nama_unit }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="btn-secondary text-xs py-2.5"
            :disabled="isLoading"
            @click="fetchAll"
          >
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': isLoading }" />
            <span>Sinkronkan</span>
          </button>

          <NuxtLink v-if="isAdmin" to="/transaksi-masuk" class="btn-primary text-xs py-2.5">
            <ArrowDownToLine class="w-4 h-4" />
            <span>Catat Barang Masuk</span>
          </NuxtLink>

          <NuxtLink to="/transaksi-keluar" class="btn-warning text-xs py-2.5">
            <ArrowUpFromLine class="w-4 h-4" />
            <span>{{ isAdmin ? 'Verifikasi SPB' : 'Ajukan Permintaan' }}</span>
          </NuxtLink>

          <NuxtLink v-if="!isAdmin" to="/barang" class="btn-primary text-xs py-2.5">
            <Package class="w-4 h-4" />
            <span>Lihat Katalog Stok</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- 4 KPI Cards -->
    <StatCards
      :total-items="barangList.length"
      :total-stock="totalStock"
      :low-stock-count="lowStockItems.length"
      :pending-count="pendingSpbCount"
    />

    <!-- Monthly Movement Chart -->
    <MutasiChart :series="monthlySeries" />

    <!-- Recent SPB & Low Stock Alerts -->
    <RecentSpbTable :recent-spb="recentSpb" :low-stock-items="lowStockItems" />
  </div>
</template>
