<script setup lang="ts">
import { Printer } from 'lucide-vue-next';
import type { KartuKendaliSummary } from '~/types/inventory';
import { formatDateShort, formatNumber, formatTanggalTandaTangan } from '~/utils/format';

defineProps<{
  open: boolean;
  card: KartuKendaliSummary | null;
}>();

const emit = defineEmits<{ close: [] }>();
const { config } = useInstansi();

const handlePrint = () => window.print();
</script>

<template>
  <BaseModal
    :open="open"
    title="Kartu Kendali Persediaan"
    :subtitle="card ? `${card.barang.nama_barang} · Tahun ${card.tahun}` : ''"
    max-width="max-w-4xl"
    @close="emit('close')"
  >
    <div v-if="card" class="print-container bg-white text-black p-2">
      <KopSurat />

      <div class="text-center mb-4">
        <h2 class="text-base font-bold uppercase underline tracking-wide">
          KARTU KENDALI BARANG PERSEDIAAN
        </h2>
        <p class="text-xs mt-1">Tahun Anggaran {{ card.tahun }}</p>
      </div>

      <div class="grid grid-cols-2 gap-2 text-xs mb-4 border border-slate-200 rounded-lg p-3">
        <div><span class="text-slate-500">Nama Barang:</span> <strong>{{ card.barang.nama_barang }}</strong></div>
        <div><span class="text-slate-500">Kode Barang:</span> <strong class="font-mono">{{ card.barang.kode_barang }}</strong></div>
        <div><span class="text-slate-500">Kategori:</span> <strong>{{ card.barang.kategori?.nama_kategori || '-' }}</strong></div>
        <div><span class="text-slate-500">Satuan / Lokasi:</span> <strong>{{ card.barang.satuan?.nama_satuan || 'Unit' }} · {{ card.barang.lokasi?.nama_lokasi || '-' }}</strong></div>
      </div>

      <table class="w-full border-collapse border border-black text-xs mb-6">
        <thead>
          <tr class="bg-slate-100">
            <th class="border border-black px-2 py-2 w-10">No</th>
            <th class="border border-black px-2 py-2 w-24">Tanggal</th>
            <th class="border border-black px-2 py-2 w-32 text-left">No. Dokumen</th>
            <th class="border border-black px-3 py-2 text-left">Uraian Mutasi</th>
            <th class="border border-black px-2 py-2 w-16 text-right">Masuk</th>
            <th class="border border-black px-2 py-2 w-16 text-right">Keluar</th>
            <th class="border border-black px-2 py-2 w-16 text-right">Saldo</th>
          </tr>
        </thead>
        <tbody>
          <tr class="bg-slate-50 font-semibold">
            <td class="border border-black px-2 py-1.5 text-center">-</td>
            <td class="border border-black px-2 py-1.5 text-center">01/01/{{ card.tahun }}</td>
            <td class="border border-black px-2 py-1.5">-</td>
            <td class="border border-black px-3 py-1.5">Saldo Awal Tahun {{ card.tahun }}</td>
            <td class="border border-black px-2 py-1.5 text-right">-</td>
            <td class="border border-black px-2 py-1.5 text-right">-</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ formatNumber(card.stock_awal_tahun) }}</td>
          </tr>
          <tr v-for="(ev, idx) in card.entries" :key="idx">
            <td class="border border-black px-2 py-1.5 text-center">{{ idx + 1 }}</td>
            <td class="border border-black px-2 py-1.5 text-center">{{ formatDateShort(ev.tanggal) }}</td>
            <td class="border border-black px-2 py-1.5 font-mono">{{ ev.no_dokumen }}</td>
            <td class="border border-black px-3 py-1.5">{{ ev.uraian }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ ev.masuk > 0 ? formatNumber(ev.masuk) : '-' }}</td>
            <td class="border border-black px-2 py-1.5 text-right">{{ ev.keluar > 0 ? formatNumber(ev.keluar) : '-' }}</td>
            <td class="border border-black px-2 py-1.5 text-right font-bold">{{ formatNumber(ev.saldo) }}</td>
          </tr>
          <tr class="bg-slate-100 font-bold">
            <td colspan="4" class="border border-black px-3 py-2 text-right">Total Mutasi &amp; Sisa Akhir</td>
            <td class="border border-black px-2 py-2 text-right">{{ formatNumber(card.totalMasuk) }}</td>
            <td class="border border-black px-2 py-2 text-right">{{ formatNumber(card.totalKeluar) }}</td>
            <td class="border border-black px-2 py-2 text-right">{{ formatNumber(card.sisaAkhir) }}</td>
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
        <span>Cetak Kartu Kendali</span>
      </button>
    </template>
  </BaseModal>
</template>
