<script setup lang="ts">
import { Save } from 'lucide-vue-next';
import type { InstansiConfig } from '~/types/inventory';

const { config, saveInstansi } = useInstansi();
const toast = useToast();
const saving = ref(false);

const form = reactive<InstansiConfig>(JSON.parse(JSON.stringify(config.value)));

watch(
  config,
  (val) => {
    Object.assign(form, JSON.parse(JSON.stringify(val)));
  },
  { deep: true }
);

const handleSave = async () => {
  saving.value = true;
  try {
    await saveInstansi(JSON.parse(JSON.stringify(form)));
    toast.success('Konfigurasi instansi & pejabat penandatangan berhasil disimpan ke Supabase.');
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menyimpan konfigurasi instansi.');
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <form class="space-y-5" @submit.prevent="handleSave">
    <div class="card p-6 space-y-4">
      <div>
        <h3 class="text-base font-bold text-slate-900">Identitas Aplikasi &amp; Unit PLN</h3>
        <p class="text-xs text-slate-500 mt-0.5">Digunakan di navigasi dan Kop Surat cetak (SPB, Kartu Kendali, Laporan)</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="input-label">Nama Aplikasi</label>
          <input v-model="form.nama_aplikasi" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">Kode Unit</label>
          <input v-model="form.kode_unit" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">Kota (Tanggal Tanda Tangan)</label>
          <input v-model="form.kota" type="text" class="input" required />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="input-label">Nama Perusahaan / Instansi</label>
          <input v-model="form.nama_instansi" type="text" class="input" required />
        </div>
        <div>
          <label class="input-label">Nama Unit Bisnis / Pembangkitan</label>
          <input v-model="form.nama_unit" type="text" class="input" required />
        </div>
      </div>

      <div>
        <label class="input-label">Alamat Lengkap Unit</label>
        <input v-model="form.alamat" type="text" class="input" />
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="card p-6 space-y-3.5">
        <h3 class="text-sm font-bold text-slate-900">Pejabat Penandatangan (KPB / Manager)</h3>
        <div>
          <label class="input-label">Nama Pejabat</label>
          <input v-model="form.pejabat_kpb.nama" type="text" class="input" />
        </div>
        <div>
          <label class="input-label">NIP</label>
          <input v-model="form.pejabat_kpb.nip" type="text" class="input font-mono" />
        </div>
        <div>
          <label class="input-label">Jabatan</label>
          <input v-model="form.pejabat_kpb.jabatan" type="text" class="input" />
        </div>
      </div>

      <div class="card p-6 space-y-3.5">
        <h3 class="text-sm font-bold text-slate-900">Pengelola Persediaan / Gudang</h3>
        <div>
          <label class="input-label">Nama Petugas</label>
          <input v-model="form.pengelola_persediaan.nama" type="text" class="input" />
        </div>
        <div>
          <label class="input-label">NIP</label>
          <input v-model="form.pengelola_persediaan.nip" type="text" class="input font-mono" />
        </div>
        <div>
          <label class="input-label">Jabatan</label>
          <input v-model="form.pengelola_persediaan.jabatan" type="text" class="input" />
        </div>
      </div>
    </div>

    <div class="flex justify-end">
      <button type="submit" class="btn-primary text-xs py-2.5 px-6" :disabled="saving">
        <Save class="w-4 h-4" />
        <span>{{ saving ? 'Menyimpan...' : 'Simpan Konfigurasi' }}</span>
      </button>
    </div>
  </form>
</template>
