<script setup lang="ts">
import { Plus, Search } from 'lucide-vue-next';
import type { Barang } from '~/types/inventory';
import { getStokStatus } from '~/utils/format';

const route = useRoute();
const { isAdmin } = useAuth();
const { barangList, kategoriList, fetchAll } = useInventory();
const toast = useToast();

const search = ref(String(route.query.search || ''));
const selectedKategori = ref<string>('all');
const statusFilter = ref<string>(String(route.query.filter || 'all'));

const showForm = ref(false);
const editItem = ref<Barang | null>(null);
const deleteTarget = ref<Barang | null>(null);
const deleting = ref(false);

watch(
  () => route.query.search,
  (val) => { if (val !== undefined) search.value = String(val); }
);

const filteredBarang = computed(() => {
  const q = search.value.trim().toLowerCase();
  return barangList.value.filter((b) => {
    const matchSearch =
      !q ||
      b.nama_barang.toLowerCase().includes(q) ||
      b.kode_barang.toLowerCase().includes(q) ||
      (b.kategori?.nama_kategori || '').toLowerCase().includes(q);
    const matchKat =
      selectedKategori.value === 'all' || String(b.id_kategori) === selectedKategori.value;
    const st = getStokStatus(b.stok, b.stok_minimum);
    const matchStatus =
      statusFilter.value === 'all' ||
      (statusFilter.value === 'rendah' && st !== 'aman') ||
      st === statusFilter.value;
    return matchSearch && matchKat && matchStatus;
  });
});

const openAdd = () => {
  editItem.value = null;
  showForm.value = true;
};

const openEdit = (item: Barang) => {
  editItem.value = item;
  showForm.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    await $fetch(`/api/barang?id=${deleteTarget.value.id}`, { method: 'DELETE' });
    await fetchAll();
    toast.success(`Barang "${deleteTarget.value.nama_barang}" berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menghapus barang.');
  } finally {
    deleting.value = false;
  }
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">
          {{ isAdmin ? 'Data Master Barang' : 'Katalog & Stok Barang' }}
        </h1>
        <p class="text-xs text-slate-500 mt-0.5">
          {{ isAdmin ? 'Kelola daftar material, persediaan ATK, batas minimum, dan penyesuaian stok' : 'Cek ketersediaan stok material dan ATK gudang UBP Keramasan' }}
        </p>
      </div>
      <button v-if="isAdmin" type="button" class="btn-primary text-xs py-2.5" @click="openAdd">
        <Plus class="w-4 h-4" />
        <span>Tambah Barang</span>
      </button>
    </div>

    <!-- Filter Bar -->
    <div class="card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
      <div class="relative md:col-span-2">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          v-model="search"
          type="text"
          placeholder="Cari kode atau nama barang..."
          class="input pl-10 py-2 text-xs"
        />
      </div>

      <select v-model="selectedKategori" class="input py-2 text-xs">
        <option value="all">Semua Kategori</option>
        <option v-for="k in kategoriList" :key="k.id" :value="String(k.id)">{{ k.nama }}</option>
      </select>

      <select v-model="statusFilter" class="input py-2 text-xs">
        <option value="all">Semua Status Stok</option>
        <option value="aman">Stok Aman</option>
        <option value="rendah">Menipis / Habis</option>
        <option value="habis">Habis (0)</option>
      </select>
    </div>

    <BarangTable :items="filteredBarang" :is-admin="isAdmin" @edit="openEdit" @delete="deleteTarget = $event" />

    <BarangFormModal :open="showForm" :edit-item="editItem" @close="showForm = false" @saved="fetchAll" />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Barang"
      :message="`Yakin ingin menghapus '${deleteTarget?.nama_barang}' dari database?`"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
