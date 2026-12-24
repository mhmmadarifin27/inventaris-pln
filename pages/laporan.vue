<script setup lang="ts">
import { Printer, Download } from 'lucide-vue-next';
import { buildLaporanBulanan } from '~/utils/stock';
import { formatNumber, getAvailableYears, getMonthName } from '~/utils/format';

const { barangList, transaksiMasuk, transaksiKeluar } = useInventory();
const toast = useToast();

const now = new Date();
const bulan = ref(now.getMonth() + 1);
const tahun = ref(now.getFullYear());
const showPrint = ref(false);

const availableYears = computed(() =>
  getAvailableYears([
    ...transaksiMasuk.value.map((t) => t.tanggal),
    ...transaksiKeluar.value.map((t) => t.tanggal),
  ])
);

const rows = computed(() =>
  buildLaporanBulanan(barangList.value, transaksiMasuk.value, transaksiKeluar.value, bulan.value, tahun.value)
);

const totals = computed(() =>
  rows.value.reduce(
    (acc, r) => ({
      awal: acc.awal + r.saldo_awal,
      masuk: acc.masuk + r.total_masuk,
      keluar: acc.keluar + r.pengeluaran,
      akhir: acc.akhir + r.saldo_akhir,
    }),
    { awal: 0, masuk: 0, keluar: 0, akhir: 0 }
  )
);

const exportCsv = () => {
  const header = ['No', 'Kode Barang', 'Nama Barang', 'Kategori', 'Satuan', 'Saldo Awal', 'Pembelian', 'Transfer Masuk', 'Pengeluaran', 'Saldo Akhir'];
  const lines = [
    header.join(','),
    ...rows.value.map((r, i) =>
      [
        i + 1,
        `"${r.kode_barang}"`,
        `"${r.nama_barang.replace(/"/g, '""')}"`,
        `"${r.kategori}"`,
        `"${r.satuan}"`,
        r.saldo_awal,
        r.pembelian,
        r.transfer_masuk,
        r.pengeluaran,
        r.saldo_akhir,
      ].join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan-Persediaan-SIGUDA-${getMonthName(bulan.value)}-${tahun.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success('File CSV Laporan Persediaan berhasil diunduh.');
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">Laporan Persediaan &amp; Stock Opname</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          Rekapitulasi bulanan persediaan material dan Berita Acara Opname siap cetak
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select v-model.number="bulan" class="input py-2 text-xs w-36">
          <option v-for="m in 12" :key="m" :value="m">{{ getMonthName(m) }}</option>
        </select>
        <select v-model.number="tahun" class="input py-2 text-xs w-24">
          <option v-for="y in availableYears" :key="y" :value="y">{{ y }}</option>
        </select>
        <button type="button" class="btn-secondary text-xs py-2" :disabled="rows.length === 0" @click="exportCsv">
          <Download class="w-4 h-4" />
          <span>Export CSV</span>
        </button>
        <button type="button" class="btn-primary text-xs py-2" @click="showPrint = true">
          <Printer class="w-4 h-4" />
          <span>Cetak Laporan</span>
        </button>
      </div>
    </div>

    <!-- Summary Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card p-4">
        <p class="text-[11px] font-semibold text-slate-500 uppercase">Total Saldo Awal</p>
        <p class="text-2xl font-extrabold text-slate-900 mt-1">{{ formatNumber(totals.awal) }}</p>
      </div>
      <div class="card p-4">
        <p class="text-[11px] font-semibold text-slate-500 uppercase">Total Masuk</p>
        <p class="text-2xl font-extrabold text-pln-blue mt-1">+{{ formatNumber(totals.masuk) }}</p>
      </div>
      <div class="card p-4">
        <p class="text-[11px] font-semibold text-slate-500 uppercase">Total Keluar</p>
        <p class="text-2xl font-extrabold text-amber-600 mt-1">-{{ formatNumber(totals.keluar) }}</p>
      </div>
      <div class="card p-4 border-l-4 border-l-pln-yellow">
        <p class="text-[11px] font-semibold text-slate-500 uppercase">Saldo Akhir</p>
        <p class="text-2xl font-extrabold text-pln-blue-dark mt-1">{{ formatNumber(totals.akhir) }}</p>
      </div>
    </div>

    <!-- Rekap Table -->
    <div class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Barang / Material</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Satuan</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Saldo Awal</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Pembelian</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Transfer</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Keluar</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Saldo Akhir</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="rows.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-xs text-slate-400">
                Belum ada data persediaan pada periode {{ getMonthName(bulan) }} {{ tahun }}.
              </td>
            </tr>
            <tr v-for="r in rows" :key="r.id_barang" class="hover:bg-slate-50/70">
              <td class="px-5 py-3">
                <p class="text-sm font-semibold text-slate-800">{{ r.nama_barang }}</p>
                <p class="text-[11px] font-mono text-slate-400">{{ r.kode_barang }} · {{ r.kategori }}</p>
              </td>
              <td class="px-4 py-3 text-center text-xs text-slate-600">{{ r.satuan }}</td>
              <td class="px-4 py-3 text-right text-xs text-slate-700">{{ formatNumber(r.saldo_awal) }}</td>
              <td class="px-4 py-3 text-right text-xs font-semibold text-pln-blue">{{ formatNumber(r.pembelian) }}</td>
              <td class="px-4 py-3 text-right text-xs text-slate-700">{{ formatNumber(r.transfer_masuk) }}</td>
              <td class="px-4 py-3 text-right text-xs font-semibold text-amber-600">{{ formatNumber(r.pengeluaran) }}</td>
              <td class="px-5 py-3 text-right text-sm font-extrabold text-slate-900">{{ formatNumber(r.saldo_akhir) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <LaporanPrintModal :open="showPrint" :bulan="bulan" :tahun="tahun" :rows="rows" @close="showPrint = false" />
  </div>
</template>
