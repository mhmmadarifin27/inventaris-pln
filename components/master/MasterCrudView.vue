<script setup lang="ts">
import { Plus, Search, Edit2, Trash2 } from 'lucide-vue-next';
import type { MasterItem } from '~/types/inventory';

const props = defineProps<{
  tipe: 'kategori' | 'satuan' | 'lokasi';
  title: string;
  subtitle: string;
  itemLabel: string;
  hasDescription?: boolean;
}>();

const { kategoriList, satuanList, lokasiList, barangList, fetchMasterAll } = useInventory();
const toast = useToast();

const list = computed<MasterItem[]>(() => {
  if (props.tipe === 'kategori') return kategoriList.value;
  if (props.tipe === 'satuan') return satuanList.value;
  return lokasiList.value;
});

const search = ref('');
const showModal = ref(false);
const editing = ref<MasterItem | null>(null);
const deleteTarget = ref<MasterItem | null>(null);
const saving = ref(false);
const form = reactive({ nama: '', deskripsi: '' });

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return list.value;
  return list.value.filter(
    (x) =>
      x.nama.toLowerCase().includes(q) ||
      (x.deskripsi || '').toLowerCase().includes(q)
  );
});

const countUsage = (id: number) => {
  if (props.tipe === 'kategori') return barangList.value.filter((b) => b.id_kategori === id).length;
  if (props.tipe === 'satuan') return barangList.value.filter((b) => b.id_satuan === id).length;
  return barangList.value.filter((b) => b.id_lokasi === id).length;
};

const openAdd = () => {
  editing.value = null;
  form.nama = '';
  form.deskripsi = '';
  showModal.value = true;
};

const openEdit = (item: MasterItem) => {
  editing.value = item;
  form.nama = item.nama;
  form.deskripsi = item.deskripsi || '';
  showModal.value = true;
};

const handleSave = async () => {
  if (!form.nama.trim()) {
    toast.error(`Nama ${props.itemLabel} wajib diisi.`);
    return;
  }
  saving.value = true;
  try {
    await $fetch('/api/master-data', {
      method: 'POST',
      body: {
        tipe: props.tipe,
        id: editing.value?.id,
        item: { nama: form.nama.trim(), deskripsi: form.deskripsi.trim() || null },
      },
    });
    await fetchMasterAll();
    toast.success(`${props.itemLabel} "${form.nama.trim()}" berhasil disimpan.`);
    showModal.value = false;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || `Gagal menyimpan ${props.itemLabel}.`);
  } finally {
    saving.value = false;
  }
};

const handleDelete = async () => {
  if (!deleteTarget.value) return;
  saving.value = true;
  try {
    await $fetch('/api/master-data', {
      method: 'DELETE',
      body: { tipe: props.tipe, id: deleteTarget.value.id },
    });
    await fetchMasterAll();
    toast.success(`${props.itemLabel} "${deleteTarget.value.nama}" berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || `Gagal menghapus ${props.itemLabel}.`);
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">{{ title }}</h1>
        <p class="text-xs text-slate-500 mt-0.5">{{ subtitle }}</p>
      </div>
      <button type="button" class="btn-primary text-xs py-2.5" @click="openAdd">
        <Plus class="w-4 h-4" />
        <span>Tambah {{ itemLabel }}</span>
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div class="relative w-full max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            type="text"
            :placeholder="`Cari ${itemLabel.toLowerCase()}...`"
            class="input pl-10 py-2 text-xs"
          />
        </div>
        <span class="text-xs font-semibold text-slate-500">{{ filtered.length }} data</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase w-14">No</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Nama {{ itemLabel }}</th>
              <th v-if="hasDescription" class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Deskripsi</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase w-32">Dipakai Barang</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase w-28">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="filtered.length === 0">
              <td :colspan="hasDescription ? 5 : 4" class="px-5 py-10 text-center text-xs text-slate-400">
                Belum ada data {{ itemLabel.toLowerCase() }}.
              </td>
            </tr>
            <tr v-for="(item, idx) in filtered" :key="item.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3 text-xs text-slate-500">{{ idx + 1 }}</td>
              <td class="px-4 py-3 text-sm font-semibold text-slate-800">{{ item.nama }}</td>
              <td v-if="hasDescription" class="px-4 py-3 text-xs text-slate-500">{{ item.deskripsi || '-' }}</td>
              <td class="px-4 py-3 text-center">
                <span class="badge bg-pln-blue-light text-pln-blue-dark text-[11px]">
                  {{ countUsage(item.id) }} item
                </span>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                    title="Edit"
                    @click="openEdit(item)"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Hapus"
                    @click="deleteTarget = item"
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

    <BaseModal
      :open="showModal"
      :title="editing ? `Edit ${itemLabel}` : `Tambah ${itemLabel}`"
      max-width="max-w-md"
      @close="showModal = false"
    >
      <form id="master-form" class="space-y-4" @submit.prevent="handleSave">
        <div>
          <label class="input-label">Nama {{ itemLabel }} *</label>
          <input v-model="form.nama" type="text" class="input" required />
        </div>
        <div v-if="hasDescription">
          <label class="input-label">Deskripsi</label>
          <textarea v-model="form.deskripsi" rows="3" class="input" />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn-secondary text-xs py-2" @click="showModal = false">Batal</button>
        <button type="submit" form="master-form" class="btn-primary text-xs py-2" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      :title="`Hapus ${itemLabel}`"
      :message="`Yakin ingin menghapus ${itemLabel.toLowerCase()} '${deleteTarget?.nama}'?`"
      :loading="saving"
      @close="deleteTarget = null"
      @confirm="handleDelete"
    />
  </div>
</template>
