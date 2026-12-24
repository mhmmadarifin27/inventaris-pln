<script setup lang="ts">
import type { UserProfile } from '~/types/inventory';

const props = defineProps<{
  open: boolean;
  target: UserProfile | null;
}>();

const emit = defineEmits<{ close: [] }>();
const toast = useToast();

const newPassword = ref('');
const saving = ref(false);

watch(() => props.open, (v) => { if (v) newPassword.value = ''; });

const handleSubmit = async () => {
  if (!props.target) return;
  if (newPassword.value.trim().length < 6) {
    toast.error('Kata sandi baru minimal 6 karakter.');
    return;
  }
  saving.value = true;
  try {
    await $fetch('/api/users', {
      method: 'PUT',
      body: { id: props.target.id, password: newPassword.value.trim() },
    });
    toast.success(`Kata sandi "${props.target.name}" berhasil diperbarui di Supabase Auth.`);
    emit('close');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal mengatur ulang kata sandi.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <BaseModal
    :open="open"
    title="Reset Kata Sandi"
    :subtitle="target ? `${target.name} (${target.email})` : ''"
    max-width="max-w-md"
    @close="emit('close')"
  >
    <form id="reset-pass-form" class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label class="input-label">Kata Sandi Baru (minimal 6 karakter) *</label>
        <input v-model="newPassword" type="password" class="input" minlength="6" required />
      </div>
    </form>
    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Batal</button>
      <button type="submit" form="reset-pass-form" class="btn-primary text-xs py-2" :disabled="saving">
        {{ saving ? 'Memperbarui...' : 'Perbarui Sandi' }}
      </button>
    </template>
  </BaseModal>
</template>
