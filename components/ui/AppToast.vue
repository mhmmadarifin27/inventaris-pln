<script setup lang="ts">
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-vue-next';

const { toasts, dismiss } = useToast();
</script>

<template>
  <div class="fixed top-5 right-5 z-[80] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none no-print">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium bg-white"
      :class="{
        'border-emerald-200 text-emerald-800': t.type === 'success',
        'border-red-200 text-red-700': t.type === 'error',
        'border-sky-200 text-pln-blue-dark': t.type === 'info',
      }"
    >
      <CheckCircle2 v-if="t.type === 'success'" class="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
      <AlertTriangle v-else-if="t.type === 'error'" class="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
      <Info v-else class="w-4 h-4 text-pln-blue flex-shrink-0 mt-0.5" />
      <span class="flex-1 text-xs leading-relaxed">{{ t.message }}</span>
      <button
        type="button"
        class="text-slate-400 hover:text-slate-600 cursor-pointer"
        @click="dismiss(t.id)"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
