<script setup lang="ts">
import { Plus, Search, CheckCircle2, XCircle, Printer, Trash2 } from 'lucide-vue-next';
import type { TransaksiKeluar } from '~/types/inventory';
import { formatDateShort, formatNumber } from '~/utils/format';

const { user, isAdmin } = useAuth();
const { transaksiKeluar, fetchAll } = useInventory();
const toast = useToast();

const search = ref('');
const statusFilter = ref<'all' | 'pending' | 'approved' | 'rejected'>('all');
const showForm = ref(false);
const printDoc = ref<TransaksiKeluar | null>(null);
const deleteTarget = ref<TransaksiKeluar | null>(null);
const busy = ref(false);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return transaksiKeluar.value.filter((t) => {
    const matchStatus = statusFilter.value === 'all' || t.status === statusFilter.value;
    const matchSearch =
      !q ||
      t.no_dokumen.toLowerCase().includes(q) ||
      (t.nama_tim || t.tujuan).toLowerCase().includes(q) ||
      (t.penanggung_jawab || t.pemohon).toLowerCase().includes(q) ||
      t.items.some((i) => i.nama_barang.toLowerCase().includes(q));
    return matchStatus && matchSearch;
  });
});

const updateStatus = async (doc: TransaksiKeluar, status: 'approved' | 'rejected') => {
  busy.value = true;
  try {
    await $fetch('/api/transaksi-keluar', {
      method: 'POST',
      body: {
        id: doc.id,
        no_dokumen: doc.no_dokumen,
        status,
        approved_by: user.value?.name || 'Admin Gudang',
        force_update: true,
      },
    });
    await fetchAll();
    toast.success(
      status === 'approved'
        ? `SPB ${doc.no_dokumen} disetujui dan stok otomatis dikurangi.`
        : `SPB ${doc.no_dokumen} ditolak.`
    );
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal memperbarui status SPB.');
  } finally {
    busy.value = false;
  }
};

const handleDelete = async () => {
  if (!deleteTarget.value) return;
  busy.value = true;
  try {
    await $fetch(`/api/transaksi-keluar?no_dokumen=${encodeURIComponent(deleteTarget.value.no_dokumen)}`, {
      method: 'DELETE',
    });
    await fetchAll();
    toast.success(`Dokumen ${deleteTarget.value.no_dokumen} berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menghapus dokumen.');
  } finally {
    busy.value = false;
  }
};

const badgeClass = (st: string) => {
  if (st === 'approved') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (st === 'rejected') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-pln-yellow-soft text-amber-800 border border-pln-yellow/60';
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">
          {{ isAdmin ? 'Pengeluaran & Verifikasi SPB' : 'Permintaan Barang (SPB)' }}
        </h1>
        <p class="text-xs text-slate-500 mt-0.5">
          {{ isAdmin ? 'Verifikasi permintaan material antar bidang & cetak Surat Permintaan Barang' : 'Ajukan permintaan barang gudang dan pantau status persetujuan' }}
        </p>
      </div>
      <button type="button" class="btn-primary text-xs py-2.5" @click="showForm = true">
        <Plus class="w-4 h-4" />
        <span>{{ isAdmin ? 'Catat Pengeluaran' : 'Buat Permintaan Baru' }}</span>
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="relative w-full max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari no. SPB, bidang, pemohon, barang..."
            class="input pl-10 py-2 text-xs"
          />
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="tab in ([['all', 'Semua'], ['pending', 'Menunggu'], ['approved', 'Disetujui'], ['rejected', 'Ditolak']] as const)"
            :key="tab[0]"
            type="button"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            :class="
              statusFilter === tab[0]
                ? 'bg-pln-blue text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            "
            @click="statusFilter = tab[0]"
          >
            {{ tab[1] }}
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">No. SPB</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Tanggal</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Bidang / Pemohon</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Item</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Qty</th>
              <th class="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase">Status</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="px-5 py-12 text-center text-xs text-slate-400">
                Belum ada dokumen pengeluaran / permintaan barang.
              </td>
            </tr>
            <tr v-for="doc in filtered" :key="doc.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3 font-mono text-xs font-bold text-pln-blue-dark">{{ doc.no_dokumen }}</td>
              <td class="px-4 py-3 text-xs text-slate-600">{{ formatDateShort(doc.tanggal) }}</td>
              <td class="px-4 py-3">
                <p class="text-xs font-semibold text-slate-800">{{ doc.nama_tim || doc.tujuan }}</p>
                <p class="text-[11px] text-slate-400">{{ doc.penanggung_jawab || doc.pemohon }}</p>
              </td>
              <td class="px-4 py-3 text-xs text-slate-700">
                <span class="font-semibold">{{ doc.items[0]?.nama_barang || '-' }}</span>
                <span v-if="doc.items.length > 1" class="text-slate-400 ml-1">
                  (+{{ doc.items.length - 1 }} item)
                </span>
              </td>
              <td class="px-4 py-3 text-right text-xs font-bold text-slate-900">{{ formatNumber(doc.jumlah) }}</td>
              <td class="px-4 py-3 text-center">
                <span class="badge text-[11px]" :class="badgeClass(doc.status)">
                  {{ doc.status === 'approved' ? 'Disetujui' : doc.status === 'rejected' ? 'Ditolak' : 'Menunggu' }}
                </span>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    v-if="isAdmin && doc.status === 'pending'"
                    type="button"
                    title="Setujui"
                    :disabled="busy"
                    class="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                    @click="updateStatus(doc, 'approved')"
                  >
                    <CheckCircle2 class="w-4 h-4" />
                  </button>
                  <button
                    v-if="isAdmin && doc.status === 'pending'"
                    type="button"
                    title="Tolak"
                    :disabled="busy"
                    class="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                    @click="updateStatus(doc, 'rejected')"
                  >
                    <XCircle class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    title="Lihat / Cetak SPB"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                    @click="printDoc = doc"
                  >
                    <Printer class="w-4 h-4" />
                  </button>
                  <button
                    v-if="isAdmin"
                    type="button"
                    title="Hapus"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    @click="deleteTarget = doc"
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

    <KeluarFormModal :open="showForm" @close="showForm = false" @saved="fetchAll" />
    <SpbPrintModal :open="Boolean(printDoc)" :doc="printDoc" @close="printDoc = null" />
    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Dokumen SPB"
      :message="`Yakin ingin menghapus SPB '${deleteTarget?.no_dokumen}'?`"
      :loading="busy"
      @close="deleteTarget = null"
      @confirm="handleDelete"
    />
  </div>
</template>
