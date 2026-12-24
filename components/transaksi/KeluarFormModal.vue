<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: []; saved: [] }>();

const { barangList, timList } = useInventory();
const { user, isAdmin } = useAuth();
const toast = useToast();
const saving = ref(false);

const form = reactive({
  tanggal: new Date().toISOString().split('T')[0],
  nama_tim: '',
  penanggung_jawab: '',
  nip_pj: '',
  keterangan: '',
  items: [{ id_barang: 0, jumlah: 1 }],
});

const availableBarang = computed(() => barangList.value.filter((b) => b.stok > 0));

const applyTimDefaults = (namaTim: string) => {
  const found = timList.value.find((t) => t.nama_tim === namaTim);
  if (found) {
    form.penanggung_jawab = found.penanggung_jawab || user.value?.name || '';
    form.nip_pj = found.nip_pj || user.value?.nip || '-';
  }
};

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    form.tanggal = new Date().toISOString().split('T')[0];
    const defaultTim = user.value?.bidang || timList.value[0]?.nama_tim || 'Keuangan, SDM & Umum';
    form.nama_tim = defaultTim;
    form.penanggung_jawab = user.value?.name || '';
    form.nip_pj = user.value?.nip || '-';
    applyTimDefaults(defaultTim);
    form.keterangan = '';
    form.items = [{ id_barang: availableBarang.value[0]?.id || 0, jumlah: 1 }];
  }
);

const addRow = () => form.items.push({ id_barang: availableBarang.value[0]?.id || 0, jumlah: 1 });
const removeRow = (idx: number) => { if (form.items.length > 1) form.items.splice(idx, 1); };
const maxStockFor = (id: number) => barangList.value.find((b) => b.id === id)?.stok || 1;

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
    toast.error('Pilih minimal satu barang dengan jumlah valid.');
    return;
  }

  for (const it of validItems) {
    const stok = maxStockFor(it.id_barang);
    if (it.jumlah > stok) {
      toast.error(`Jumlah "${it.nama_barang}" melebihi stok tersedia (${stok}).`);
      return;
    }
  }

  saving.value = true;
  try {
    await $fetch('/api/transaksi-keluar', {
      method: 'POST',
      body: {
        tanggal: form.tanggal,
        nama_tim: form.nama_tim.trim() || 'Unit PLN',
        penanggung_jawab: form.penanggung_jawab.trim() || user.value?.name || 'Pegawai',
        nip_pj: form.nip_pj.trim() || '-',
        keterangan: form.keterangan.trim(),
        status: isAdmin.value ? 'approved' : 'pending',
        created_by: user.value?.name || 'Pegawai',
        approved_by: isAdmin.value ? user.value?.name : null,
        items: validItems,
      },
    });
    toast.success(
      isAdmin.value
        ? 'Pengeluaran barang dicatat dan langsung disetujui.'
        : 'Permintaan barang (SPB) berhasil diajukan, menunggu verifikasi Admin.'
    );
    emit('saved');
    emit('close');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menyimpan permintaan barang.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <BaseModal
    :open="open"
    :title="isAdmin ? 'Catat Pengeluaran Barang (SPB)' : 'Ajukan Permintaan Barang (SPB)'"
    max-width="max-w-2xl"
    @close="emit('close')"
  >
    <form id="keluar-form" class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="input-label">Tanggal *</label>
          <input v-model="form.tanggal" type="date" class="input" required />
        </div>
        <div>
          <label class="input-label">Bidang / Tim Pemohon *</label>
          <select
            v-model="form.nama_tim"
            class="input"
            @change="applyTimDefaults(form.nama_tim)"
          >
            <option v-for="t in timList" :key="t.id" :value="t.nama_tim">{{ t.nama_tim }}</option>
            <option v-if="timList.length === 0" value="Keuangan, SDM & Umum">Keuangan, SDM &amp; Umum</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="input-label">Penanggung Jawab / Pemohon *</label>
          <input v-model="form.penanggung_jawab" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">NIP Penanggung Jawab</label>
          <input v-model="form.nip_pj" type="text" class="input font-mono" />
        </div>
      </div>

      <div class="border border-slate-200 rounded-xl p-3.5 space-y-3 bg-slate-50/50">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold text-slate-700">Daftar Barang Diminta</p>
          <button
            type="button"
            class="text-xs font-semibold text-pln-blue hover:underline inline-flex items-center gap-1 cursor-pointer"
            @click="addRow"
          >
            <Plus class="w-3.5 h-3.5" /> Tambah Baris
          </button>
        </div>

        <div
          v-if="availableBarang.length === 0"
          class="text-xs text-amber-700 bg-pln-yellow-soft border border-pln-yellow/60 rounded-lg p-3"
        >
          Belum ada barang dengan stok tersedia (&gt; 0).
        </div>

        <div
          v-for="(row, idx) in form.items"
          :key="idx"
          class="grid grid-cols-12 gap-2 items-center"
        >
          <div class="col-span-8">
            <select v-model.number="row.id_barang" class="input py-2 text-xs" required>
              <option :value="0" disabled>-- Pilih Barang --</option>
              <option v-for="b in availableBarang" :key="b.id" :value="b.id">
                {{ b.nama_barang }} (Tersedia: {{ b.stok }} {{ b.satuan?.nama_satuan || 'Unit' }})
              </option>
            </select>
          </div>
          <div class="col-span-3">
            <input
              v-model.number="row.jumlah"
              type="number"
              min="1"
              :max="maxStockFor(row.id_barang)"
              class="input py-2 text-xs text-right"
              required
            />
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
        <label class="input-label">Keperluan / Keterangan</label>
        <textarea v-model="form.keterangan" rows="2" class="input" />
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Batal</button>
      <button
        type="submit"
        form="keluar-form"
        class="btn-primary text-xs py-2"
        :disabled="saving || availableBarang.length === 0"
      >
        {{ saving ? 'Mengirim...' : (isAdmin ? 'Simpan & Setujui' : 'Kirim Permintaan') }}
      </button>
    </template>
  </BaseModal>
</template>
