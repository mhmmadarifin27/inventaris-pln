<script setup lang="ts">
import type { UserProfile, UserRole } from '~/types/inventory';

const props = defineProps<{
  open: boolean;
  editUser: UserProfile | null;
}>();

const emit = defineEmits<{ close: []; saved: [] }>();

const { timList } = useInventory();
const { user: currentUser, saveSession } = useAuth();
const toast = useToast();
const saving = ref(false);

const form = reactive({
  name: '',
  nip: '',
  email: '',
  role: 'user' as UserRole,
  bidang: '',
  is_active: true,
  password: '',
});

watch(
  () => [props.open, props.editUser],
  () => {
    if (!props.open) return;
    if (props.editUser) {
      form.name = props.editUser.name;
      form.nip = props.editUser.nip || '';
      form.email = props.editUser.email;
      form.role = props.editUser.role;
      form.bidang = props.editUser.bidang || '';
      form.is_active = props.editUser.is_active;
      form.password = '';
    } else {
      form.name = '';
      form.nip = '';
      form.email = '';
      form.role = 'user';
      form.bidang = timList.value[0]?.nama_tim || '';
      form.is_active = true;
      form.password = '';
    }
  },
  { immediate: true }
);

const handleSubmit = async () => {
  if (!form.name.trim() || !form.email.trim()) {
    toast.error('Nama lengkap dan email wajib diisi.');
    return;
  }
  if (form.password.trim() && form.password.trim().length < 6) {
    toast.error('Kata sandi minimal 6 karakter.');
    return;
  }

  saving.value = true;
  try {
    if (props.editUser) {
      await $fetch('/api/users', {
        method: 'PUT',
        body: {
          id: props.editUser.id,
          name: form.name.trim(),
          nip: form.nip.trim(),
          email: form.email.trim().toLowerCase(),
          role: form.role,
          bidang: form.bidang,
          is_active: form.is_active,
          ...(form.password.trim() ? { password: form.password.trim() } : {}),
        },
      });
      if (currentUser.value?.id === props.editUser.id) {
        saveSession({
          ...currentUser.value,
          name: form.name.trim(),
          nip: form.nip.trim(),
          email: form.email.trim().toLowerCase(),
          role: form.role,
          bidang: form.bidang,
        });
      }
      toast.success(`Akun "${form.name.trim()}" berhasil diperbarui di Supabase.`);
    } else {
      await $fetch('/api/users', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          nip: form.nip.trim(),
          email: form.email.trim().toLowerCase(),
          role: form.role,
          bidang: form.bidang,
          is_active: form.is_active,
          password: form.password.trim() || 'pln123',
        },
      });
      toast.success(
        `Akun "${form.name.trim()}" berhasil didaftarkan ke Supabase Auth${form.password.trim() ? '.' : ' (sandi default: pln123).'}`
      );
    }
    emit('saved');
    emit('close');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menyimpan akun pengguna.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <BaseModal
    :open="open"
    :title="editUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'"
    subtitle="Langsung tersimpan di Supabase Auth & tabel profiles"
    @close="emit('close')"
  >
    <form id="user-form" class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="input-label">Nama Lengkap *</label>
          <input v-model="form.name" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">NIP</label>
          <input v-model="form.nip" type="text" class="input font-mono" />
        </div>
      </div>

      <div>
        <label class="input-label">Email Kedinasan *</label>
        <input v-model="form.email" type="email" class="input" required />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="input-label">Role Akses</label>
          <select v-model="form.role" class="input">
            <option value="user">Pegawai PLN</option>
            <option value="admin">Administrator Gudang</option>
          </select>
        </div>
        <div>
          <label class="input-label">Bidang / Unit</label>
          <select v-model="form.bidang" class="input">
            <option value="">-- Pilih Bidang --</option>
            <option v-for="t in timList" :key="t.id" :value="t.nama_tim">{{ t.nama_tim }}</option>
          </select>
        </div>
      </div>

      <div>
        <label class="input-label">
          {{ editUser ? 'Kata Sandi Baru (Kosongkan jika tidak diubah)' : 'Kata Sandi (Opsional, default: pln123)' }}
        </label>
        <input v-model="form.password" type="password" class="input" minlength="6" />
      </div>

      <label class="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
        <input v-model="form.is_active" type="checkbox" class="custom-checkbox" />
        <span>Akun Aktif (dapat masuk ke sistem)</span>
      </label>
    </form>

    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Batal</button>
      <button type="submit" form="user-form" class="btn-primary text-xs py-2" :disabled="saving">
        {{ saving ? 'Menyimpan...' : 'Simpan Akun' }}
      </button>
    </template>
  </BaseModal>
</template>
