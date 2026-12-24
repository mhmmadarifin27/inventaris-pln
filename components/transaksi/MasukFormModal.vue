<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: []; saved: [] }>();

const { barangList } = useInventory();
const { user } = useAuth();
const toast = useToast();
const saving = ref(false);

const form = reactive({
  tanggal: new Date().toISOString().split('T')[0],
  sumber: 'Pembelian',
  no_referensi: '',
  keterangan: '',
  items: [{ id_barang: 0, jumlah: 1 }],
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    form.tanggal = new Date().toISOString().split('T')[0];
    form.sumber = 'Pembelian';
    form.no_referensi = '';
    form.keterangan = '';
    form.items = [{ id_barang: barangList.value[0]?.id || 0, jumlah: 1 }];
  }
);

const addRow = () => {
  form.items.push({ id_barang: barangList.value[0]?.id || 0, jumlah: 1 });
};

const removeRow = (idx: number) => {
  if (form.items.length > 1) form.items.splice(idx, 1);
};

const handleSubmit = async () => {
  const validItems = form.items
    .filter((row) => row.id_barang > 0 && row.jumlah > 0)
    .map((row) => {
      const b = barangList.value.find((x) => x.id === row.id_barang);
      return {
        id_barang: row.id_barang,
        nama_barang: b?.nama_barang || '-',
        kode_barang: b?.kode_barang || '-',
        satuan: b?.satuan?.nama_satuan || 'Unit',
        jumlah: Number(row.jumlah),
        barang: b,
      };
    });

  if (validItems.length === 0) {
    toast.error('Pilih minimal satu barang dengan jumlah lebih dari 0.');
    return;
  }

  saving.value = true;
  try {
    await $fetch('/api/transaksi-masuk', {
      method: 'POST',
      body: {
        tanggal: form.tanggal,
        sumber: form.sumber,
        no_referensi: form.no_referensi.trim(),
        keterangan: form.keterangan.trim(),
        created_by: user.value?.name || 'Admin Gudang',
        items: validItems,
      },
    });
    toast.success('Transaksi barang masuk berhasil dicatat dan stok diperbarui.');
    emit('saved');
    emit('close');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal mencatat barang masuk.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <BaseModal
    :open="open"
    title="Catat Barang Masuk"
    subtitle="Stok master barang akan otomatis bertambah setelah disimpan"
    max-width="max-w-2xl"
    @close="emit('close')"
  >
    <form id="masuk-form" class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="input-label">Tanggal Masuk *</label>
          <input v-model="form.tanggal" type="date" class="input" required />
        </div>
        <div>
          <label class="input-label">Sumber Penerimaan</label>
          <select v-model="form.sumber" class="input">
            <option value="Pembelian">Pembelian / Pengadaan</option>
            <option value="Transfer Masuk">Transfer Masuk Unit Lain</option>
            <option value="Pengembalian">Pengembalian Material</option>
            <option value="Hibah">Hibah / Lainnya</option>
          </select>
        </div>
        <div>
          <label class="input-label">No. Surat Jalan / PO</label>
          <input v-model="form.no_referensi" type="text" class="input" placeholder="Opsional" />
        </div>
      </div>

      <div class="border border-slate-200 rounded-xl p-3.5 space-y-3 bg-slate-50/50">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold text-slate-700">Daftar Barang Diterima</p>
          <button
            type="button"
            class="text-xs font-semibold text-pln-blue hover:underline inline-flex items-center gap-1 cursor-pointer"
            @click="addRow"
          >
            <Plus class="w-3.5 h-3.5" /> Tambah Baris
          </button>
        </div>

        <div
          v-if="barangList.length === 0"
          class="text-xs text-amber-700 bg-pln-yellow-soft border border-pln-yellow/60 rounded-lg p-3"
        >
          Belum ada data barang di master. Silakan tambah barang terlebih dahulu di menu Data Barang.
        </div>

        <div
          v-for="(row, idx) in form.items"
          :key="idx"
          class="grid grid-cols-12 gap-2 items-center"
        >
          <div class="col-span-8">
            <select v-model.number="row.id_barang" class="input py-2 text-xs" required>
              <option :value="0" disabled>-- Pilih Barang --</option>
              <option v-for="b in barangList" :key="b.id" :value="b.id">
                {{ b.kode_barang }} · {{ b.nama_barang }} (Stok: {{ b.stok }} {{ b.satuan?.nama_satuan || 'Unit' }})
              </option>
            </select>
          </div>
          <div class="col-span-3">
            <input v-model.number="row.jumlah" type="number" min="1" class="input py-2 text-xs text-right" required />
          </div>
          <div class="col-span-1 flex justify-end">
            <button
              type="button"
              :disabled="form.items.length <= 1"
              class="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
              @click="removeRow(idx)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <label class="input-label">Catatan / Keterangan</label>
        <textarea v-model="form.keterangan" rows="2" class="input" />
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Batal</button>
      <button
        type="submit"
        form="masuk-form"
        class="btn-primary text-xs py-2"
        :disabled="saving || barangList.length === 0"
      >
        {{ saving ? 'Menyimpan...' : 'Simpan Barang Masuk' }}
      </button>
    </template>
  </BaseModal>
</template>
