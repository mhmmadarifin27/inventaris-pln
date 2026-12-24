<script setup lang="ts">
import { ArrowRight, AlertTriangle } from 'lucide-vue-next';
import type { Barang, TransaksiKeluar } from '~/types/inventory';
import { formatDateShort, formatNumber } from '~/utils/format';

defineProps<{
  recentSpb: TransaksiKeluar[];
  lowStockItems: Barang[];
}>();

const statusBadge = (status: string) => {
  if (status === 'approved') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'rejected') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-pln-yellow-soft text-amber-800 border border-pln-yellow/60';
};

const statusLabel = (status: string) => {
  if (status === 'approved') return 'Disetujui';
  if (status === 'rejected') return 'Ditolak';
  return 'Menunggu';
};
</script>

<template>
  <div class="grid grid-cols-1 xl:grid-cols-3 gap-5">
    <!-- Recent SPB Table -->
    <div class="card xl:col-span-2 overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-900">Permintaan Barang (SPB) Terbaru</h3>
          <p class="text-xs text-slate-500 mt-0.5">5 dokumen pengeluaran terakhir</p>
        </div>
        <NuxtLink
          to="/transaksi-keluar"
          class="text-xs font-semibold text-pln-blue hover:text-pln-blue-dark inline-flex items-center gap-1"
        >
          Lihat Semua <ArrowRight class="w-3.5 h-3.5" />
        </NuxtLink>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">No. SPB</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Tanggal</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Bidang / Pemohon</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Total Qty</th>
              <th class="px-5 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="recentSpb.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-xs text-slate-400">
                Belum ada riwayat permintaan barang.
              </td>
            </tr>
            <tr v-for="spb in recentSpb" :key="spb.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3 font-mono text-xs font-bold text-pln-blue-dark">{{ spb.no_dokumen }}</td>
              <td class="px-4 py-3 text-xs text-slate-600">{{ formatDateShort(spb.tanggal) }}</td>
              <td class="px-4 py-3">
                <p class="text-xs font-semibold text-slate-800">{{ spb.nama_tim || spb.tujuan }}</p>
                <p class="text-[11px] text-slate-400">{{ spb.penanggung_jawab || spb.pemohon }}</p>
              </td>
              <td class="px-4 py-3 text-right text-xs font-bold text-slate-800">
                {{ formatNumber(spb.jumlah) }}
              </td>
              <td class="px-5 py-3 text-center">
                <span class="badge text-[11px]" :class="statusBadge(spb.status)">
                  {{ statusLabel(spb.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Low Stock Alert List -->
    <div class="card overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <AlertTriangle class="w-4 h-4 text-amber-500" />
          <h3 class="text-sm font-bold text-slate-900">Peringatan Stok</h3>
        </div>
        <NuxtLink to="/barang" class="text-xs font-semibold text-pln-blue hover:underline">
          Kelola
        </NuxtLink>
      </div>

      <div class="divide-y divide-slate-100 max-h-80 overflow-y-auto">
        <div v-if="lowStockItems.length === 0" class="px-5 py-10 text-center text-xs text-slate-400">
          Semua stok barang dalam kondisi aman.
        </div>
        <div
          v-for="item in lowStockItems"
          :key="item.id"
          class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70"
        >
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-800 truncate">{{ item.nama_barang }}</p>
            <p class="text-[11px] text-slate-400 font-mono">{{ item.kode_barang }}</p>
          </div>
          <div class="text-right flex-shrink-0">
            <span
              class="badge text-[11px]"
              :class="
                item.stok <= 0
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-pln-yellow-soft text-amber-800 border border-pln-yellow/60'
              "
            >
              {{ formatNumber(item.stok) }} {{ item.satuan?.nama_satuan || 'Unit' }}
            </span>
            <p class="text-[10px] text-slate-400 mt-0.5">Min: {{ item.stok_minimum }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
