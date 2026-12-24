<script setup lang="ts">
import { Edit2, Trash2, Package, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import type { Barang } from '~/types/inventory';
import { formatNumber, getStokStatus } from '~/utils/format';

const props = defineProps<{
  items: Barang[];
  isAdmin: boolean;
}>();

const emit = defineEmits<{
  edit: [item: Barang];
  delete: [item: Barang];
}>();

const page = ref(1);
const perPage = 12;

watch(() => props.items.length, () => { page.value = 1; });

const totalPages = computed(() => Math.max(1, Math.ceil(props.items.length / perPage)));
const paginated = computed(() => {
  const start = (page.value - 1) * perPage;
  return props.items.slice(start, start + perPage);
});

const badgeClass = (b: Barang) => {
  const s = getStokStatus(b.stok, b.stok_minimum);
  if (s === 'habis') return 'bg-red-50 text-red-700 border border-red-200';
  if (s === 'rendah') return 'bg-pln-yellow-soft text-amber-800 border border-pln-yellow/60';
  return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
};

const badgeLabel = (b: Barang) => {
  const s = getStokStatus(b.stok, b.stok_minimum);
  if (s === 'habis') return 'Habis';
  if (s === 'rendah') return 'Menipis';
  return 'Aman';
};
</script>

<template>
  <div class="card overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 border-b border-slate-100">
          <tr>
            <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Barang / Material</th>
            <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Kategori</th>
            <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Lokasi</th>
            <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Stok</th>
            <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Status</th>
            <th v-if="isAdmin" class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase w-28">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="paginated.length === 0">
            <td :colspan="isAdmin ? 6 : 5" class="px-5 py-12 text-center text-xs text-slate-400">
              Tidak ada data barang yang sesuai filter.
            </td>
          </tr>
          <tr v-for="item in paginated" :key="item.id" class="hover:bg-slate-50/70">
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-pln-blue-light text-pln-blue flex items-center justify-center overflow-hidden flex-shrink-0 border border-slate-200/70">
                  <img v-if="item.foto_url" :src="item.foto_url" :alt="item.nama_barang" class="w-full h-full object-cover" />
                  <Package v-else class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-slate-800 truncate">{{ item.nama_barang }}</p>
                  <p class="text-[11px] font-mono text-slate-400">{{ item.kode_barang }}</p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 text-xs text-slate-600">{{ item.kategori?.nama_kategori || '-' }}</td>
            <td class="px-4 py-3 text-xs text-slate-600">{{ item.lokasi?.nama_lokasi || '-' }}</td>
            <td class="px-4 py-3 text-right">
              <p class="text-sm font-bold text-slate-900">
                {{ formatNumber(item.stok) }}
                <span class="text-xs font-normal text-slate-500">{{ item.satuan?.nama_satuan || 'Unit' }}</span>
              </p>
              <p class="text-[10px] text-slate-400">Min: {{ item.stok_minimum }}</p>
            </td>
            <td class="px-4 py-3 text-center">
              <span class="badge text-[11px]" :class="badgeClass(item)">{{ badgeLabel(item) }}</span>
            </td>
            <td v-if="isAdmin" class="px-5 py-3 text-right">
              <div class="inline-flex items-center gap-1">
                <button
                  type="button"
                  title="Edit"
                  class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                  @click="emit('edit', item)"
                >
                  <Edit2 class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Hapus"
                  class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  @click="emit('delete', item)"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
      <span>Halaman {{ page }} dari {{ totalPages }} ({{ items.length }} barang)</span>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          :disabled="page <= 1"
          @click="page--"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>
        <button
          type="button"
          class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          :disabled="page >= totalPages"
          @click="page++"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
</template>
