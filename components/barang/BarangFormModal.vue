<script setup lang="ts">
import { Upload, Trash2 } from 'lucide-vue-next';
import type { Barang } from '~/types/inventory';

const props = defineProps<{
  open: boolean;
  editItem: Barang | null;
}>();

const emit = defineEmits<{ close: []; saved: [] }>();

const { kategoriList, satuanList, lokasiList } = useInventory();
const toast = useToast();
const saving = ref(false);

const form = reactive({
  kode_barang: '',
  nama_barang: '',
  id_kategori: null as number | null,
  id_satuan: null as number | null,
  id_lokasi: null as number | null,
  stok: 0,
  stok_minimum: 5,
  deskripsi: '',
  foto_url: null as string | null,
});

watch(
  () => [props.open, props.editItem],
  () => {
    if (!props.open) return;
    if (props.editItem) {
      form.kode_barang = props.editItem.kode_barang;
      form.nama_barang = props.editItem.nama_barang;
      form.id_kategori = props.editItem.id_kategori;
      form.id_satuan = props.editItem.id_satuan;
      form.id_lokasi = props.editItem.id_lokasi;
      form.stok = props.editItem.stok;
      form.stok_minimum = props.editItem.stok_minimum;
      form.deskripsi = props.editItem.deskripsi || '';
      form.foto_url = props.editItem.foto_url || null;
    } else {
      form.kode_barang = `PLN-${String(Date.now()).slice(-5)}`;
      form.nama_barang = '';
      form.id_kategori = kategoriList.value[0]?.id ?? null;
      form.id_satuan = satuanList.value[0]?.id ?? null;
      form.id_lokasi = lokasiList.value[0]?.id ?? null;
      form.stok = 0;
      form.stok_minimum = 5;
      form.deskripsi = '';
      form.foto_url = null;
    }
  },
  { immediate: true }
);

const handlePhoto = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    toast.error('Ukuran foto maksimal 2MB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => { form.foto_url = String(reader.result || ''); };
  reader.readAsDataURL(file);
};

const handleSubmit = async () => {
  if (!form.kode_barang.trim() || !form.nama_barang.trim()) {
    toast.error('Kode dan nama barang wajib diisi.');
    return;
  }
  saving.value = true;
  try {
    if (props.editItem) {
      await $fetch('/api/barang', {
        method: 'PUT',
        body: {
          id: props.editItem.id,
          kode_barang: form.kode_barang.trim(),
          nama_barang: form.nama_barang.trim(),
          id_kategori: form.id_kategori,
          id_satuan: form.id_satuan,
          id_lokasi: form.id_lokasi,
          stok: Number(form.stok) || 0,
          stok_minimum: Number(form.stok_minimum) || 0,
          deskripsi: form.deskripsi.trim() || null,
          foto_url: form.foto_url,
        },
      });
      toast.success(`Barang "${form.nama_barang.trim()}" berhasil diperbarui.`);
    } else {
      await $fetch('/api/barang', {
        method: 'POST',
        body: {
          kode_barang: form.kode_barang.trim(),
          nama_barang: form.nama_barang.trim(),
          id_kategori: form.id_kategori,
          id_satuan: form.id_satuan,
          id_lokasi: form.id_lokasi,
          stok: Number(form.stok) || 0,
          stok_minimum: Number(form.stok_minimum) || 0,
          deskripsi: form.deskripsi.trim() || null,
          foto_url: form.foto_url,
        },
      });
      toast.success(`Barang "${form.nama_barang.trim()}" berhasil ditambahkan.`);
    }
    emit('saved');
    emit('close');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menyimpan data barang.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <BaseModal
    :open="open"
    :title="editItem ? 'Edit Data Barang' : 'Tambah Barang Baru'"
    subtitle="Data tersimpan otomatis ke database cloud Supabase"
    @close="emit('close')"
  >
    <form id="barang-form" class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="input-label">Kode Barang *</label>
          <input v-model="form.kode_barang" type="text" class="input font-mono" required />
        </div>
        <div>
          <label class="input-label">Nama Barang / Material *</label>
          <input v-model="form.nama_barang" type="text" class="input" required />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label class="input-label">Kategori</label>
          <select v-model="form.id_kategori" class="input">
            <option v-for="k in kategoriList" :key="k.id" :value="k.id">{{ k.nama }}</option>
          </select>
        </div>
        <div>
          <label class="input-label">Satuan</label>
          <select v-model="form.id_satuan" class="input">
            <option v-for="s in satuanList" :key="s.id" :value="s.id">{{ s.nama }}</option>
          </select>
        </div>
        <div>
          <label class="input-label">Lokasi Gudang</label>
          <select v-model="form.id_lokasi" class="input">
            <option v-for="l in lokasiList" :key="l.id" :value="l.id">{{ l.nama }}</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label class="input-label">{{ editItem ? 'Stok Saat Ini (Penyesuaian)' : 'Stok Awal' }}</label>
          <input v-model.number="form.stok" type="number" min="0" class="input" />
        </div>
        <div>
          <label class="input-label">Batas Stok Minimum</label>
          <input v-model.number="form.stok_minimum" type="number" min="0" class="input" />
        </div>
      </div>

      <div>
        <label class="input-label">Foto Barang (Opsional)</label>
        <div class="flex items-center gap-3">
          <div
            v-if="form.foto_url"
            class="w-14 h-14 rounded-xl border border-slate-200 overflow-hidden flex-shrink-0"
          >
            <img :src="form.foto_url" alt="Preview" class="w-full h-full object-cover" />
          </div>
          <label class="btn-secondary text-xs py-2 cursor-pointer">
            <Upload class="w-3.5 h-3.5" />
            <span>Pilih Foto</span>
            <input type="file" accept="image/*" class="hidden" @change="handlePhoto" />
          </label>
          <button
            v-if="form.foto_url"
            type="button"
            class="text-xs text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
            @click="form.foto_url = null"
          >
            <Trash2 class="w-3.5 h-3.5" /> Hapus
          </button>
        </div>
      </div>

      <div>
        <label class="input-label">Spesifikasi / Keterangan</label>
        <textarea v-model="form.deskripsi" rows="2" class="input" />
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Batal</button>
      <button type="submit" form="barang-form" class="btn-primary text-xs py-2" :disabled="saving">
        {{ saving ? 'Menyimpan...' : 'Simpan Barang' }}
      </button>
    </template>
  </BaseModal>
</template>
