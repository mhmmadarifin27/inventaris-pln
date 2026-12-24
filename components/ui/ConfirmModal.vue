<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next';

defineProps<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}>();

const emit = defineEmits<{ close: []; confirm: [] }>();
</script>

<template>
  <BaseModal :open="open" :title="title" max-width="max-w-sm" @close="emit('close')">
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
        <AlertTriangle class="w-5 h-5" />
      </div>
      <p class="text-sm text-slate-600 leading-relaxed">{{ message }}</p>
    </div>
    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">
        Batal
      </button>
      <button
        type="button"
        class="btn-danger text-xs py-2"
        :disabled="loading"
        @click="emit('confirm')"
      >
        {{ loading ? 'Memproses...' : (confirmLabel || 'Hapus') }}
      </button>
    </template>
  </BaseModal>
</template>
