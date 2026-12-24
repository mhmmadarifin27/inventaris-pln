<script setup lang="ts">
import { Printer } from 'lucide-vue-next';
import type { TransaksiKeluar } from '~/types/inventory';
import { formatDate, formatNumber, formatTanggalTandaTangan } from '~/utils/format';

defineProps<{
  open: boolean;
  doc: TransaksiKeluar | null;
}>();

const emit = defineEmits<{ close: [] }>();
const { config } = useInstansi();

const handlePrint = () => window.print();
</script>

<template>
  <BaseModal
    :open="open"
    title="Surat Permintaan Barang (SPB)"
    :subtitle="doc?.no_dokumen"
    max-width="max-w-3xl"
    @close="emit('close')"
  >
    <div v-if="doc" class="print-container bg-white text-black p-2">
      <KopSurat />

      <div class="text-center mb-5">
        <h2 class="text-base font-bold uppercase underline tracking-wide">
          SURAT PERMINTAAN BARANG (SPB)
        </h2>
        <p class="text-xs font-mono mt-1">Nomor: {{ doc.no_dokumen }}</p>
      </div>

      <div class="grid grid-cols-2 gap-3 text-xs mb-4 border border-slate-200 rounded-lg p-3">
        <div><span class="text-slate-500">Tanggal:</span> <strong>{{ formatDate(doc.tanggal) }}</strong></div>
        <div><span class="text-slate-500">Bidang / Unit:</span> <strong>{{ doc.nama_tim || doc.tujuan }}</strong></div>
        <div><span class="text-slate-500">Pemohon:</span> <strong>{{ doc.penanggung_jawab || doc.pemohon }}</strong></div>
        <div><span class="text-slate-500">Keperluan:</span> <strong>{{ doc.note || '-' }}</strong></div>
      </div>

      <table class="w-full border-collapse border border-black text-xs mb-6">
        <thead>
          <tr class="bg-slate-100">
            <th class="border border-black px-2 py-2 w-10">No</th>
            <th class="border border-black px-3 py-2 text-left">Kode Barang</th>
            <th class="border border-black px-3 py-2 text-left">Uraian Barang / Material</th>
            <th class="border border-black px-3 py-2 text-center w-20">Satuan</th>
            <th class="border border-black px-3 py-2 text-right w-20">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, idx) in doc.items" :key="idx">
            <td class="border border-black px-2 py-1.5 text-center">{{ idx + 1 }}</td>
            <td class="border border-black px-3 py-1.5 font-mono">{{ it.kode_barang || '-' }}</td>
            <td class="border border-black px-3 py-1.5">{{ it.nama_barang }}</td>
            <td class="border border-black px-3 py-1.5 text-center">{{ it.satuan || 'Unit' }}</td>
            <td class="border border-black px-3 py-1.5 text-right font-bold">{{ formatNumber(it.jumlah) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="signature-block grid grid-cols-2 gap-8 text-xs text-center mt-8">
        <div>
          <p>Yang Menerima / Pemohon,</p>
          <p class="font-semibold">{{ doc.nama_tim || doc.tujuan }}</p>
          <div class="h-16" />
          <p class="font-bold underline">{{ doc.penanggung_jawab || doc.pemohon }}</p>
          <p class="text-[11px]">NIP. {{ doc.nip_pj || '-' }}</p>
        </div>
        <div>
          <p>{{ formatTanggalTandaTangan(doc.tanggal, config.kota) }}</p>
          <p class="font-semibold">{{ config.pengelola_persediaan.jabatan }}</p>
          <div class="h-16" />
          <p class="font-bold underline">{{ config.pengelola_persediaan.nama }}</p>
          <p class="text-[11px]">NIP. {{ config.pengelola_persediaan.nip }}</p>
        </div>
      </div>
    </div>

    <template #footer>
      <button type="button" class="btn-secondary text-xs py-2" @click="emit('close')">Tutup</button>
      <button type="button" class="btn-primary text-xs py-2" @click="handlePrint">
        <Printer class="w-4 h-4" />
        <span>Cetak SPB</span>
      </button>
    </template>
  </BaseModal>
</template>
