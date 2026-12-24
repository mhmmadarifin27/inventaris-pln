<script setup lang="ts">
import { X } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    subtitle?: string;
    maxWidth?: string;
  }>(),
  { maxWidth: 'max-w-lg' }
);

const emit = defineEmits<{ close: [] }>();
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="fixed inset-0 z-[70] bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      @click.self="emit('close')"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-h-[92vh] flex flex-col overflow-hidden"
        :class="props.maxWidth"
      >
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-shrink-0 no-print">
          <div>
            <h3 class="text-base font-bold text-slate-900">{{ props.title }}</h3>
            <p v-if="props.subtitle" class="text-xs text-slate-500 mt-0.5">{{ props.subtitle }}</p>
          </div>
          <button
            type="button"
            aria-label="Tutup dialog"
            class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="overflow-y-auto flex-1 p-5">
          <slot />
        </div>

        <div
          v-if="$slots.footer"
          class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2.5 flex-shrink-0 no-print"
        >
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
