<script setup lang="ts">
import { Printer } from 'lucide-vue-next';
import type { LaporanRow } from '~/types/inventory';
import {
  formatNumber,
  formatTanggalTandaTangan,
  getMonthName,
  getTeksBeritaAcaraOpname,
} from '~/utils/format';

defineProps<{
  open: boolean;
  bulan: number;
  tahun: number;
  rows: LaporanRow[];
}>();

const emit = defineEmits<{ close: [] }>();
const { config } = useInstansi();

const handlePrint = () => window.print();
</script>

<template>
  <BaseModal
    :open="open"
    title="Cetak Laporan Persediaan & Opname"
    :subtitle="`Periode ${getMonthName(bulan)} ${tahun}`"
    max-width="max-w-5xl"
    @close="emit('close')"
  >
    <div class="print-container bg-white text-black p-2">
      <KopSurat />

      <div class="text-center mb-4">
        <h2 class="text-base font-bold uppercase underline tracking-wide">
          LAPORAN REKAPITULASI PERSEDIAAN &amp; BERITA ACARA STOCK OPNAME
        </h2>
        <p class="text-xs mt-1">Periode: {{ getMonthName(bulan) }} {{ tahun }}</p>
      </div>

      <p class="text-xs text-justify leading-relaxed mb-4">
        {{ getTeksBeritaAcaraOpname(new Date()) }}
      </p>

      <table class="w-full border-collapse border border-black text-xs mb-6">
        <thead>
          <tr class="bg-slate-100">
            <th class="border border-black px-2 py-2 w-10">No</th>
            <th class="border border-black px-2 py-2 text-left">Kode</th>
            <th class="border border-black px-3 py-2 text-left">Uraian Barang / Material</th>
            <th class="border border-black px-2 py-2 text-center">Satuan</th>
            <th class="border border-black px-2 py-2 text-right">Saldo Awal</th>
            <th class="border border-black px-2 py-2 text-right">Pembelian</th>
            <th class="border border-black px-2 py-2 text-right">Transfer</th>
            <th class="border border-black px-2 py-2 text-right">Keluar</th>
            <th class="border border-black px-2 py-2 text-right">Saldo Akhir</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, idx) in rows" :key="r.id_barang">
            <td class="border border-black px-2 py-1.5 text-center">{{ idx + 1 }}</td>
            <td class="border border-black px-2 py-1.5 font-mono">{{ r.kode_barang }}</td>
            <td class="border border-black px-3 py-1.5">{{ r.nama_barang }}</td>
            <td class="border border-black px-2 py-1.5 text-center">{{ r.satuan }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ formatNumber(r.saldo_awal) }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ formatNumber(r.pembelian) }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ formatNumber(r.transfer_masuk) }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ formatNumber(r.pengeluaran) }}</td>
            <td class="border border-black px-2 py-1.5 text-right font-bold">{{ formatNumber(r.saldo_akhir) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="signature-block grid grid-cols-2 gap-8 text-xs text-center mt-8">
        <div>
          <p>Mengetahui,</p>
          <p class="font-semibold">{{ config.pejabat_kpb.jabatan }}</p>
          <div class="h-16" />
          <p class="font-bold underline">{{ config.pejabat_kpb.nama }}</p>
          <p class="text-[11px]">NIP. {{ config.pejabat_kpb.nip }}</p>
        </div>
        <div>
          <p>{{ formatTanggalTandaTangan(new Date(), config.kota) }}</p>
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
        <span>Cetak Laporan</span>
      </button>
    </template>
  </BaseModal>
</template>
