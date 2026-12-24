<script setup lang="ts">
import { Plus, Edit2, Trash2 } from 'lucide-vue-next';
import type { TimPemohon } from '~/types/inventory';

const { timList, fetchMasterAll } = useInventory();
const toast = useToast();

const showModal = ref(false);
const editing = ref<TimPemohon | null>(null);
const deleteTarget = ref<TimPemohon | null>(null);
const saving = ref(false);

const form = reactive({
  nama_tim: '',
  penanggung_jawab: '',
  nip_pj: '',
});

const openAdd = () => {
  editing.value = null;
  form.nama_tim = '';
  form.penanggung_jawab = '';
  form.nip_pj = '';
  showModal.value = true;
};

const openEdit = (t: TimPemohon) => {
  editing.value = t;
  form.nama_tim = t.nama_tim;
  form.penanggung_jawab = t.penanggung_jawab;
  form.nip_pj = t.nip_pj;
  showModal.value = true;
};

const handleSave = async () => {
  if (!form.nama_tim.trim()) {
    toast.error('Nama bidang/tim wajib diisi.');
    return;
  }
  saving.value = true;
  try {
    await $fetch('/api/master-data', {
      method: 'POST',
      body: {
        tipe: 'tim',
        id: editing.value?.id,
        item: {
          nama_tim: form.nama_tim.trim(),
          penanggung_jawab: form.penanggung_jawab.trim(),
          nip_pj: form.nip_pj.trim(),
        },
      },
    });
    await fetchMasterAll();
    toast.success(`Bidang "${form.nama_tim.trim()}" berhasil disimpan.`);
    showModal.value = false;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menyimpan data bidang.');
  } finally {
    saving.value = false;
  }
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  saving.value = true;
  try {
    await $fetch('/api/master-data', {
      method: 'DELETE',
      body: { tipe: 'tim', id: deleteTarget.value.id },
    });
    await fetchMasterAll();
    toast.success(`Bidang "${deleteTarget.value.nama_tim}" berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menghapus bidang.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <div class="card overflow-hidden">
    <div class="p-4 border-b border-slate-100 flex items-center justify-between">
      <div>
        <h3 class="text-sm font-bold text-slate-900">Daftar Bidang / Tim Pemohon</h3>
        <p class="text-xs text-slate-500 mt-0.5">Dipakai otomatis pada form pengajuan SPB &amp; tanda tangan</p>
      </div>
      <button type="button" class="btn-primary text-xs py-2" @click="openAdd">
        <Plus class="w-4 h-4" />
        <span>Tambah Bidang</span>
      </button>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 border-b border-slate-100">
          <tr>
            <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Nama Bidang / Tim</th>
            <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Penanggung Jawab</th>
            <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">NIP PJ</th>
            <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase w-28">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="t in timList" :key="t.id" class="hover:bg-slate-50/70">
            <td class="px-5 py-3 text-sm font-semibold text-slate-800">{{ t.nama_tim }}</td>
            <td class="px-4 py-3 text-xs text-slate-600">{{ t.penanggung_jawab || '-' }}</td>
            <td class="px-4 py-3 text-xs font-mono text-slate-500">{{ t.nip_pj || '-' }}</td>
            <td class="px-5 py-3 text-right">
              <div class="inline-flex items-center gap-1">
                <button
                  type="button"
                  class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                  @click="openEdit(t)"
                >
                  <Edit2 class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  @click="deleteTarget = t"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseModal
      :open="showModal"
      :title="editing ? 'Edit Bidang / Tim' : 'Tambah Bidang / Tim'"
      max-width="max-w-md"
      @close="showModal = false"
    >
      <form id="bidang-form" class="space-y-4" @submit.prevent="handleSave">
        <div>
          <label class="input-label">Nama Bidang / Tim *</label>
          <input v-model="form.nama_tim" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">Nama Penanggung Jawab</label>
          <input v-model="form.penanggung_jawab" type="text" class="input" />
        </div>
        <div>
          <label class="input-label">NIP Penanggung Jawab</label>
          <input v-model="form.nip_pj" type="text" class="input font-mono" />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn-secondary text-xs py-2" @click="showModal = false">Batal</button>
        <button type="submit" form="bidang-form" class="btn-primary text-xs py-2" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </template>
    </BaseModal>

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Bidang"
      :message="`Yakin ingin menghapus bidang '${deleteTarget?.nama_tim}'?`"
      :loading="saving"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
