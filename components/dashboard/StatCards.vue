<script setup lang="ts">
import { Package, Layers, AlertTriangle, Clock } from 'lucide-vue-next';
import { formatNumber } from '~/utils/format';

defineProps<{
  totalItems: number;
  totalStock: number;
  lowStockCount: number;
  pendingCount: number;
}>();
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
    <!-- Card 1: Jenis Barang -->
    <NuxtLink to="/barang" class="card p-5 hover:shadow-card-hover hover:border-pln-blue/30 group">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Jenis Barang</p>
          <p class="text-3xl font-extrabold text-slate-900 mt-2">{{ formatNumber(totalItems) }}</p>
          <p class="text-xs text-slate-400 mt-1">Material &amp; ATK terdaftar</p>
        </div>
        <div class="w-11 h-11 rounded-xl bg-pln-blue-light text-pln-blue flex items-center justify-center group-hover:bg-pln-blue group-hover:text-white transition-colors">
          <Package class="w-5 h-5" />
        </div>
      </div>
      <div class="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full w-2/3 bg-pln-blue rounded-full" />
      </div>
    </NuxtLink>

    <!-- Card 2: Total Unit Stok -->
    <NuxtLink to="/barang" class="card p-5 hover:shadow-card-hover hover:border-pln-blue/30 group">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Stok Tersedia</p>
          <p class="text-3xl font-extrabold text-slate-900 mt-2">{{ formatNumber(totalStock) }}</p>
          <p class="text-xs text-slate-400 mt-1">Akumulasi seluruh gudang</p>
        </div>
        <div class="w-11 h-11 rounded-xl bg-pln-blue text-white flex items-center justify-center">
          <Layers class="w-5 h-5" />
        </div>
      </div>
      <div class="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full w-3/4 bg-pln-blue-dark rounded-full" />
      </div>
    </NuxtLink>

    <!-- Card 3: Stok Menipis / Habis -->
    <NuxtLink to="/barang?filter=rendah" class="card p-5 hover:shadow-card-hover hover:border-pln-yellow group">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stok Menipis / Habis</p>
          <p class="text-3xl font-extrabold mt-2" :class="lowStockCount > 0 ? 'text-amber-600' : 'text-slate-900'">
            {{ formatNumber(lowStockCount) }}
          </p>
          <p class="text-xs text-slate-400 mt-1">Perlu restock segera</p>
        </div>
        <div class="w-11 h-11 rounded-xl bg-pln-yellow-soft text-amber-600 border border-pln-yellow/60 flex items-center justify-center">
          <AlertTriangle class="w-5 h-5" />
        </div>
      </div>
      <div class="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full w-1/2 bg-pln-yellow rounded-full" />
      </div>
    </NuxtLink>

    <!-- Card 4: SPB Menunggu Persetujuan -->
    <NuxtLink to="/transaksi-keluar" class="card p-5 hover:shadow-card-hover hover:border-pln-blue/30 group">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">SPB Menunggu</p>
          <p class="text-3xl font-extrabold mt-2" :class="pendingCount > 0 ? 'text-pln-blue' : 'text-slate-900'">
            {{ formatNumber(pendingCount) }}
          </p>
          <p class="text-xs text-slate-400 mt-1">Permintaan belum diverifikasi</p>
        </div>
        <div class="w-11 h-11 rounded-xl bg-pln-yellow text-slate-900 flex items-center justify-center">
          <Clock class="w-5 h-5" />
        </div>
      </div>
      <div class="mt-4 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full w-1/3 bg-pln-yellow rounded-full" />
      </div>
    </NuxtLink>
  </div>
</template>
