<script setup lang="ts">
import { formatNumber } from '~/utils/format';

const props = defineProps<{
  series: Array<{ key: string; label: string; masuk: number; keluar: number }>;
}>();

const maxValue = computed(() => {
  const m = Math.max(10, ...props.series.flatMap((s) => [s.masuk, s.keluar]));
  return Math.ceil(m / 10) * 10;
});

const pct = (val: number) => Math.max(val > 0 ? 6 : 0, Math.round((val / maxValue.value) * 100));
</script>

<template>
  <div class="card p-5 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h3 class="text-sm font-bold text-slate-900">Arus Mutasi 6 Bulan Terakhir</h3>
        <p class="text-xs text-slate-500 mt-0.5">Perbandingan total unit barang masuk dan keluar disetujui</p>
      </div>
      <div class="flex items-center gap-4 text-xs font-semibold">
        <span class="flex items-center gap-1.5 text-slate-600">
          <span class="w-3 h-3 rounded bg-pln-blue inline-block" /> Barang Masuk
        </span>
        <span class="flex items-center gap-1.5 text-slate-600">
          <span class="w-3 h-3 rounded bg-pln-yellow inline-block" /> Barang Keluar
        </span>
      </div>
    </div>

    <div class="grid grid-cols-6 gap-3 sm:gap-5 items-end h-52 pt-4 border-b border-slate-100 pb-2">
      <div
        v-for="item in props.series"
        :key="item.key"
        class="flex flex-col items-center h-full justify-end group"
      >
        <div class="flex items-end justify-center gap-1.5 w-full h-40">
          <!-- Bar Masuk -->
          <div class="relative flex flex-col items-center justify-end h-full w-4 sm:w-6">
            <span class="text-[10px] font-bold text-pln-blue mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {{ formatNumber(item.masuk) }}
            </span>
            <div
              class="w-full rounded-t-md bg-pln-blue transition-all duration-300"
              :style="{ height: `${pct(item.masuk)}%` }"
              :title="`Masuk: ${formatNumber(item.masuk)}`"
            />
          </div>
          <!-- Bar Keluar -->
          <div class="relative flex flex-col items-center justify-end h-full w-4 sm:w-6">
            <span class="text-[10px] font-bold text-amber-600 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {{ formatNumber(item.keluar) }}
            </span>
            <div
              class="w-full rounded-t-md bg-pln-yellow transition-all duration-300"
              :style="{ height: `${pct(item.keluar)}%` }"
              :title="`Keluar: ${formatNumber(item.keluar)}`"
            />
          </div>
        </div>
        <span class="text-[11px] font-semibold text-slate-500 mt-2.5">{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>
