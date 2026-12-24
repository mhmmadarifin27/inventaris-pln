import type {
  Barang,
  KartuKendaliEntry,
  KartuKendaliSummary,
  LaporanRow,
  TransaksiKeluar,
  TransaksiMasuk,
} from '~/types/inventory';

function parseDateParts(tgl: string): { year: number; month: number } {
  const clean = String(tgl || '').split('T')[0];
  const [y, m] = clean.split('-').map(Number);
  return { year: y || 0, month: m || 0 };
}

/**
 * Hitung kartu kendali satu tahun untuk seluruh barang (mendukung rollover saldo lintas tahun
 * dan tetap mempertahankan barang bersaldo akhir 0 apabila memiliki riwayat mutasi).
 */
export function buildKartuKendaliList(
  barangs: Barang[],
  txMasuk: TransaksiMasuk[],
  txKeluar: TransaksiKeluar[],
  tahun: number
): KartuKendaliSummary[] {
  const approvedKeluar = txKeluar.filter((t) => t.status === 'approved');

  return barangs
    .map((barang) => {
      const baseline = typeof barang.stok_baseline === 'number' ? barang.stok_baseline : 0;
      let masukSebelum = 0;
      let keluarSebelum = 0;
      const rawEvents: Array<{ tanggal: string; no_dokumen: string; uraian: string; masuk: number; keluar: number }> = [];

      for (const tm of txMasuk) {
        const { year } = parseDateParts(tm.tanggal);
        for (const it of tm.items) {
          if (it.id_barang !== barang.id) continue;
          if (year < tahun) masukSebelum += it.jumlah;
          else if (year === tahun) {
            rawEvents.push({
              tanggal: tm.tanggal,
              no_dokumen: tm.no_dokumen,
              uraian: `${tm.sumber || 'Penerimaan'}${tm.note ? ` — ${tm.note}` : ''}`,
              masuk: it.jumlah,
              keluar: 0,
            });
          }
        }
      }

      for (const tk of approvedKeluar) {
        const { year } = parseDateParts(tk.tanggal);
        for (const it of tk.items) {
          if (it.id_barang !== barang.id) continue;
          if (year < tahun) keluarSebelum += it.jumlah;
          else if (year === tahun) {
            rawEvents.push({
              tanggal: tk.tanggal,
              no_dokumen: tk.no_dokumen,
              uraian: `Pengeluaran · ${tk.nama_tim || tk.tujuan} (${tk.penanggung_jawab || tk.pemohon})`,
              masuk: 0,
              keluar: it.jumlah,
            });
          }
        }
      }

      rawEvents.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      const stockAwal = Math.max(0, baseline + masukSebelum - keluarSebelum);

      let running = stockAwal;
      let totalMasuk = 0;
      let totalKeluar = 0;
      const entries: KartuKendaliEntry[] = rawEvents.map((ev) => {
        totalMasuk += ev.masuk;
        totalKeluar += ev.keluar;
        running = Math.max(0, running + ev.masuk - ev.keluar);
        return { ...ev, saldo: running };
      });

      return {
        barang,
        tahun,
        stock_awal_tahun: stockAwal,
        totalMasuk,
        totalKeluar,
        sisaAkhir: running,
        entries,
      };
    })
    .filter(
      (c) =>
        c.sisaAkhir > 0 ||
        c.stock_awal_tahun > 0 ||
        c.totalMasuk > 0 ||
        c.totalKeluar > 0 ||
        c.entries.length > 0
    );
}

/**
 * Rekapitulasi Laporan Persediaan per Bulan & Tahun.
 * Mempertahankan barang dengan saldo akhir 0 apabila memiliki mutasi pada periode tersebut.
 */
export function buildLaporanBulanan(
  barangs: Barang[],
  txMasuk: TransaksiMasuk[],
  txKeluar: TransaksiKeluar[],
  bulan: number,
  tahun: number
): LaporanRow[] {
  const approvedKeluar = txKeluar.filter((t) => t.status === 'approved');
  const targetKey = tahun * 100 + bulan;

  return barangs
    .map((b) => {
      const baseline = typeof b.stok_baseline === 'number' ? b.stok_baseline : 0;
      let masukPrev = 0;
      let keluarPrev = 0;
      let pembelian = 0;
      let transferMasuk = 0;
      let pengeluaran = 0;

      for (const tm of txMasuk) {
        const { year, month } = parseDateParts(tm.tanggal);
        const key = year * 100 + month;
        for (const it of tm.items) {
          if (it.id_barang !== b.id) continue;
          if (key < targetKey) masukPrev += it.jumlah;
          else if (key === targetKey) {
            if ((tm.sumber || '').toLowerCase().includes('transfer')) transferMasuk += it.jumlah;
            else pembelian += it.jumlah;
          }
        }
      }

      for (const tk of approvedKeluar) {
        const { year, month } = parseDateParts(tk.tanggal);
        const key = year * 100 + month;
        for (const it of tk.items) {
          if (it.id_barang !== b.id) continue;
          if (key < targetKey) keluarPrev += it.jumlah;
          else if (key === targetKey) pengeluaran += it.jumlah;
        }
      }

      const saldoAwal = Math.max(0, baseline + masukPrev - keluarPrev);
      const totalMasuk = pembelian + transferMasuk;
      const saldoAkhir = Math.max(0, saldoAwal + totalMasuk - pengeluaran);

      return {
        id_barang: b.id,
        kode_barang: b.kode_barang,
        nama_barang: b.nama_barang,
        kategori: b.kategori?.nama_kategori || '-',
        satuan: b.satuan?.nama_satuan || 'Unit',
        saldo_awal: saldoAwal,
        pembelian,
        transfer_masuk: transferMasuk,
        total_masuk: totalMasuk,
        pengeluaran,
        saldo_akhir: saldoAkhir,
      };
    })
    .filter(
      (row) =>
        row.saldo_awal > 0 ||
        row.pembelian > 0 ||
        row.transfer_masuk > 0 ||
        row.pengeluaran > 0 ||
        row.saldo_akhir > 0
    );
}

/**
 * Seri data grafik 6 bulan terakhir (Masuk vs Keluar disetujui) untuk Dashboard.
 */
export function buildMonthlySeries(
  txMasuk: TransaksiMasuk[],
  txKeluar: TransaksiKeluar[],
  monthsBack = 6
) {
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const now = new Date();
  const slots: Array<{ key: string; label: string; masuk: number; keluar: number }> = [];

  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    slots.push({ key, label: `${shortMonths[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`, masuk: 0, keluar: 0 });
  }

  const slotMap = new Map(slots.map((s) => [s.key, s]));
  for (const tm of txMasuk) {
    const key = String(tm.tanggal || '').slice(0, 7);
    const slot = slotMap.get(key);
    if (slot) slot.masuk += tm.items.reduce((acc, it) => acc + it.jumlah, 0);
  }
  for (const tk of txKeluar) {
    if (tk.status !== 'approved') continue;
    const key = String(tk.tanggal || '').slice(0, 7);
    const slot = slotMap.get(key);
    if (slot) slot.keluar += tk.items.reduce((acc, it) => acc + it.jumlah, 0);
  }

  return slots;
}
