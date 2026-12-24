<script setup lang="ts">
import { Search, Printer } from 'lucide-vue-next';
import type { KartuKendaliSummary } from '~/types/inventory';
import { buildKartuKendaliList } from '~/utils/stock';
import { formatNumber, getAvailableYears } from '~/utils/format';

const { barangList, transaksiMasuk, transaksiKeluar } = useInventory();

const selectedYear = ref(new Date().getFullYear());
const search = ref('');
const activeCard = ref<KartuKendaliSummary | null>(null);

const availableYears = computed(() => {
  const dates = [
    ...transaksiMasuk.value.map((t) => t.tanggal),
    ...transaksiKeluar.value.map((t) => t.tanggal),
  ];
  return getAvailableYears(dates);
});

const cards = computed(() =>
  buildKartuKendaliList(barangList.value, transaksiMasuk.value, transaksiKeluar.value, selectedYear.value)
);

const filteredCards = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return cards.value;
  return cards.value.filter(
    (c) =>
      c.barang.nama_barang.toLowerCase().includes(q) ||
      c.barang.kode_barang.toLowerCase().includes(q)
  );
});
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">Kartu Kendali Persediaan</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          Riwayat mutasi masuk/keluar per barang dengan saldo rollover otomatis lintas tahun
        </p>
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs font-semibold text-slate-600">Tahun:</label>
        <select v-model.number="selectedYear" class="input py-2 text-xs w-28">
          <option v-for="y in availableYears" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>

    <div class="card overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div class="relative w-full max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari kode atau nama barang..."
            class="input pl-10 py-2 text-xs"
          />
        </div>
        <span class="text-xs font-semibold text-slate-500">{{ filteredCards.length }} kartu aktif</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Barang</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Satuan</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Saldo Awal {{ selectedYear }}</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Total Masuk</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Total Keluar</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Sisa Akhir</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase w-28">Kartu</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="filteredCards.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-xs text-slate-400">
                Belum ada kartu kendali aktif untuk tahun {{ selectedYear }}.
              </td>
            </tr>
            <tr v-for="card in filteredCards" :key="card.barang.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3">
                <p class="text-sm font-semibold text-slate-800">{{ card.barang.nama_barang }}</p>
                <p class="text-[11px] font-mono text-slate-400">{{ card.barang.kode_barang }}</p>
              </td>
              <td class="px-4 py-3 text-center text-xs text-slate-600">{{ card.barang.satuan?.nama_satuan || 'Unit' }}</td>
              <td class="px-4 py-3 text-right text-xs font-semibold text-slate-700">{{ formatNumber(card.stock_awal_tahun) }}</td>
              <td class="px-4 py-3 text-right text-xs font-bold text-pln-blue">+{{ formatNumber(card.totalMasuk) }}</td>
              <td class="px-4 py-3 text-right text-xs font-bold text-amber-600">-{{ formatNumber(card.totalKeluar) }}</td>
              <td class="px-4 py-3 text-right text-sm font-extrabold text-slate-900">{{ formatNumber(card.sisaAkhir) }}</td>
              <td class="px-5 py-3 text-right">
                <button
                  type="button"
                  class="btn-secondary text-xs py-1.5 px-3"
                  @click="activeCard = card"
                >
                  <Printer class="w-3.5 h-3.5" />
                  <span>Lihat</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <KartuKendaliPrint :open="Boolean(activeCard)" :card="activeCard" @close="activeCard = null" />
  </div>
</template>
