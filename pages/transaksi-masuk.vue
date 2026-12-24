<script setup lang="ts">
import { Plus, Search, Eye, Trash2 } from 'lucide-vue-next';
import type { TransaksiMasuk } from '~/types/inventory';
import { formatDateShort, formatNumber } from '~/utils/format';

const { transaksiMasuk, fetchAll } = useInventory();
const toast = useToast();

const search = ref('');
const showForm = ref(false);
const viewDoc = ref<TransaksiMasuk | null>(null);
const deleteTarget = ref<TransaksiMasuk | null>(null);
const deleting = ref(false);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return transaksiMasuk.value;
  return transaksiMasuk.value.filter(
    (t) =>
      t.no_dokumen.toLowerCase().includes(q) ||
      (t.sumber || '').toLowerCase().includes(q) ||
      t.items.some((i) => i.nama_barang.toLowerCase().includes(q))
  );
});

const handleDelete = async () => {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    await $fetch(`/api/transaksi-masuk?no_dokumen=${encodeURIComponent(deleteTarget.value.no_dokumen)}`, {
      method: 'DELETE',
    });
    await fetchAll();
    toast.success(`Dokumen ${deleteTarget.value.no_dokumen} berhasil dihapus.`);
    deleteTarget.value = null;
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'Gagal menghapus transaksi masuk.');
  } finally {
    deleting.value = false;
  }
};
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900">Transaksi Barang Masuk</h1>
        <p class="text-xs text-slate-500 mt-0.5">Pencatatan penerimaan material &amp; persediaan gudang</p>
      </div>
      <button type="button" class="btn-primary text-xs py-2.5" @click="showForm = true">
        <Plus class="w-4 h-4" />
        <span>Catat Barang Masuk</span>
      </button>
    </div>

    <div class="card overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div class="relative w-full max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari no. dokumen, sumber, atau barang..."
            class="input pl-10 py-2 text-xs"
          />
        </div>
        <span class="text-xs font-semibold text-slate-500">{{ filtered.length }} dokumen</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b border-slate-100">
            <tr>
              <th class="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">No. Dokumen</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Tanggal</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Sumber</th>
              <th class="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Rincian Item</th>
              <th class="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Total Qty</th>
              <th class="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase w-28">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="filtered.length === 0">
              <td colspan="6" class="px-5 py-12 text-center text-xs text-slate-400">
                Belum ada riwayat transaksi masuk.
              </td>
            </tr>
            <tr v-for="doc in filtered" :key="doc.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-3 font-mono text-xs font-bold text-pln-blue-dark">{{ doc.no_dokumen }}</td>
              <td class="px-4 py-3 text-xs text-slate-600">{{ formatDateShort(doc.tanggal) }}</td>
              <td class="px-4 py-3">
                <span class="badge bg-pln-blue-light text-pln-blue-dark text-[11px]">{{ doc.sumber }}</span>
              </td>
              <td class="px-4 py-3 text-xs text-slate-700">
                <span class="font-semibold">{{ doc.items[0]?.nama_barang || '-' }}</span>
                <span v-if="doc.items.length > 1" class="text-slate-400 ml-1">
                  (+{{ doc.items.length - 1 }} item lainnya)
                </span>
              </td>
              <td class="px-4 py-3 text-right text-xs font-bold text-slate-900">{{ formatNumber(doc.jumlah) }}</td>
              <td class="px-5 py-3 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    title="Lihat / Cetak"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-pln-blue hover:bg-pln-blue-light cursor-pointer"
                    @click="viewDoc = doc"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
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

    <MasukFormModal :open="showForm" @close="showForm = false" @saved="fetchAll" />
    <MasukDetailModal :open="Boolean(viewDoc)" :doc="viewDoc" @close="viewDoc = null" />
    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Transaksi Masuk"
      :message="`Yakin ingin menghapus dokumen '${deleteTarget?.no_dokumen}'? Saldo stok akan otomatis disesuaikan ulang.`"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="handleDelete"
    />
  </div>
</template>
