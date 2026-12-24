<script setup lang="ts">
import { Plus, Search, Edit2, KeyRound, Trash2, UserCheck, UserX } from 'lucide-vue-next';
import type { UserProfile } from '~/types/inventory';

const toast = useToast();

const users = ref<UserProfile[]>([]);
const loading = ref(false);
const search = ref('');
const roleFilter = ref<'all' | 'admin' | 'user'>('all');

const showForm = ref(false);
const editUser = ref<UserProfile | null>(null);
const resetTarget = ref<UserProfile | null>(null);
const deleteTarget = ref<UserProfile | null>(null);
const busy = ref(false);

const fetchUsers = async () => {
  loading.value = true;
  try {
    const res = await $fetch<{ data: UserProfile[] }>('/api/users');
    users.value = res.data || [];
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal memuat daftar pengguna dari Supabase.');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchUsers);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return users.value.filter((u) => {
    const matchRole = roleFilter.value === 'all' || u.role === roleFilter.value;
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.bidang || '').toLowerCase().includes(q) ||
      (u.nip || '').includes(q);
    return matchRole && matchQ;
  });
});

const toggleActive = async (u: UserProfile) => {
  busy.value = true;
  try {
    await $fetch('/api/users', {
      method: 'PUT',
      body: { id: u.id, is_active: !u.is_active },
    });
    await fetchUsers();
    toast.success(`Status "${u.name}" diubah menjadi ${!u.is_active ? 'Aktif' : 'Nonaktif'}.`);
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal mengubah status akun.');
  } finally {
    busy.value = false;
  }
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  busy.value = true;
  try {
    await $fetch(`/api/users?id=${encodeURIComponent(deleteTarget.value.id)}`, { method: 'DELETE' });
    await fetchUsers();
    toast.success(`Pengguna "${deleteTarget.value.name}" berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menghapus pengguna.');
  } finally {
    busy.value = false;
  }
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">Manajemen User</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          Kelola akun pegawai &amp; administrator yang terdaftar resmi di Supabase Auth
        </p>
      </div>
      <button
        type="button"
        class="btn-primary text-xs py-2.5"
        @click="editUser = null; showForm = true"
      >
        <Plus class="w-4 h-4" />
        <span>Tambah User</span>
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="relative w-full max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama, NIP, email, atau bidang..."
            class="input pl-10 py-2 text-xs"
          />
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="tab in ([['all', 'Semua'], ['admin', 'Admin'], ['user', 'Pegawai']] as const)"
            :key="tab[0]"
            type="button"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            :class="roleFilter === tab[0] ? 'bg-pln-blue text-white' : 'bg-slate-100 text-slate-600'"
            @click="roleFilter = tab[0]"
          >
            {{ tab[1] }}
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Pengguna</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Bidang</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Role</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Status</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="loading">
              <td colspan="5" class="px-5 py-10 text-center text-xs text-slate-400">Memuat data Supabase...</td>
            </tr>
            <tr v-else-if="filtered.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-xs text-slate-400">Tidak ada pengguna ditemukan.</td>
            </tr>
            <tr v-for="u in filtered" :key="u.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <UserAvatar :src="u.avatar_url" :alt="u.name" size-class="w-9 h-9" />
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-slate-800 truncate">{{ u.name }}</p>
                    <p class="text-xs text-slate-500 truncate">{{ u.email }}</p>
                    <p v-if="u.nip" class="text-[11px] font-mono text-slate-400">NIP. {{ u.nip }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-xs text-slate-600">{{ u.bidang || '-' }}</td>
              <td class="px-4 py-3 text-center">
                <span
                  class="badge text-[11px]"
                  :class="
                    u.role === 'admin'
                      ? 'bg-pln-blue-light text-pln-blue-dark border border-pln-blue/20'
                      : 'bg-pln-yellow-soft text-amber-800 border border-pln-yellow/60'
                  "
                >
                  {{ u.role === 'admin' ? 'Administrator' : 'Pegawai PLN' }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <span
                  class="badge text-[11px]"
                  :class="u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'"
                >
                  {{ u.is_active ? 'Aktif' : 'Nonaktif' }}
                </span>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    :title="u.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                    :disabled="busy"
                    class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                    @click="toggleActive(u)"
                  >
                    <UserX v-if="u.is_active" class="w-4 h-4 text-amber-600" />
                    <UserCheck v-else class="w-4 h-4 text-emerald-600" />
                  </button>
                  <button
                    type="button"
                    title="Reset Sandi"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                    @click="resetTarget = u"
                  >
                    <KeyRound class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Edit"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                    @click="editUser = u; showForm = true"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    @click="deleteTarget = u"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UserFormModal :open="showForm" :edit-user="editUser" @close="showForm = false" @saved="fetchUsers" />
    <ResetPasswordModal :open="Boolean(resetTarget)" :target="resetTarget" @close="resetTarget = null" />
    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Akun Pengguna"
      :message="`Yakin ingin menghapus akun '${deleteTarget?.name}' (${deleteTarget?.email}) dari Supabase Auth?`"
      :loading="busy"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
