// ==========================================
// SIMPAN PLN - Data Management & Reset Store
// ==========================================

import { ALL_SAMPLE_BARANG_PLN, SAMPLE_TRANSAKSI_MASUK, SAMPLE_TRANSAKSI_KELUAR, mockUsers } from './mock-data';
import { TIM_PEMOHON_LIST, DEFAULT_INSTANSI_CONFIG, INSTANSI_STORAGE_KEY, formatNamaPJ } from '@/types';

export const DATA_STORE_VERSION = 'v20261117_simpan_pln_v1';

/**
 * Inisialisasi otomatis pada awal aplikasi dimuat.
 * Jika versi data berubah (migrasi dari template BPS ke PLN), cache lokal lama
 * dibersihkan dan diisi dengan master data & akun awal PLN.
 */
export function initOrMigrateStore(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const storedVersion = localStorage.getItem('sipersedia_data_version');

    if (storedVersion !== DATA_STORE_VERSION) {
      localStorage.setItem('sipersedia_barang_list', JSON.stringify([]));
      localStorage.setItem('sipersedia_transaksi_masuk', JSON.stringify([]));
      localStorage.setItem('sipersedia_transaksi_keluar', JSON.stringify([]));

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sipersedia_laporan_data_')) {
          localStorage.removeItem(key);
        }
      });

      localStorage.removeItem('sipersedia_passwords');
      localStorage.setItem('sipersedia_users_list', JSON.stringify(mockUsers));
      localStorage.setItem('sipersedia_tim_list', JSON.stringify(TIM_PEMOHON_LIST));

      if (!localStorage.getItem(INSTANSI_STORAGE_KEY)) {
        localStorage.setItem(INSTANSI_STORAGE_KEY, JSON.stringify(DEFAULT_INSTANSI_CONFIG));
      }

      // Reset default master data ke kategori/satuan/lokasi PLN
      localStorage.setItem('sipersedia_kategori_list', JSON.stringify([
        { id: 1, nama: 'Alat Tulis Kantor & Cetakan', deskripsi: 'Perlengkapan tulis, formulir, dan administrasi kantor', jumlah_barang: 0 },
        { id: 2, nama: 'Material Jaringan & Kabel', deskripsi: 'Kabel SR/TR/TM, konektor, isolator, dan aksesoris tiang', jumlah_barang: 0 },
        { id: 3, nama: 'Alat Pengukur & Pembatas (APP)', deskripsi: 'kWh meter, MCB, box APP, dan segel PLN', jumlah_barang: 0 },
        { id: 4, nama: 'Perlengkapan K3 & APD', deskripsi: 'Helm safety, sarung tangan isolasi, body harness, rompi kerja', jumlah_barang: 0 },
        { id: 5, nama: 'Peralatan Komputer & IT', deskripsi: 'Perangkat keras, toner printer, dan jaringan kantor', jumlah_barang: 0 },
        { id: 6, nama: 'Perlengkapan Rumah Tangga & Kebersihan', deskripsi: 'Kebutuhan operasional gudang dan kantor', jumlah_barang: 0 },
      ]));

      localStorage.setItem('sipersedia_satuan_list', JSON.stringify([
        { id: 1, nama: 'Buah' },
        { id: 2, nama: 'Unit' },
        { id: 3, nama: 'Set' },
        { id: 4, nama: 'Meter' },
        { id: 5, nama: 'Roll' },
        { id: 6, nama: 'Rim' },
        { id: 7, nama: 'Pak' },
        { id: 8, nama: 'Kotak' },
        { id: 9, nama: 'Dus' },
        { id: 10, nama: 'Lembar' },
        { id: 11, nama: 'Pasang' },
      ]));

      localStorage.setItem('sipersedia_lokasi_list', JSON.stringify([
        { id: 1, nama: 'Gudang Utama Material', deskripsi: 'Area penyimpanan material utama PLN', jumlah_barang: 0 },
        { id: 2, nama: 'Rak APP & Meter', deskripsi: 'Rak penyimpanan kWh meter, MCB, dan segel', jumlah_barang: 0 },
        { id: 3, nama: 'Rak Kabel & Aksesoris', deskripsi: 'Area penyimpanan kabel, konektor, dan material jaringan', jumlah_barang: 0 },
        { id: 4, nama: 'Gudang ATK & Arsip', deskripsi: 'Ruang penyimpanan ATK, cetakan, dan dokumen', jumlah_barang: 0 },
        { id: 5, nama: 'Ruang K3 & APD', deskripsi: 'Tempat penyimpanan perlengkapan keselamatan kerja', jumlah_barang: 0 },
      ]));

      // Migrasikan sesi aktif apabila masih memakai akun lama template BPS
      const activeStored = localStorage.getItem('sipersedia_user');
      if (activeStored) {
        try {
          const parsed = JSON.parse(activeStored);
          if (parsed.email?.endsWith('@bps.go.id') || parsed.email === 'arifinkembar2@gmail.com' || parsed.email === 'okusbps@gmail.com') {
            if (parsed.role === 'admin') {
              parsed.name = 'Admin Gudang PLN';
              parsed.email = 'admin@pln.co.id';
              parsed.bidang = 'Keuangan, SDM & Umum';
            } else {
              parsed.name = 'Pegawai PLN';
              parsed.email = 'pegawai@pln.co.id';
              parsed.bidang = '';
            }
            localStorage.setItem('sipersedia_user', JSON.stringify(parsed));
          }
        } catch {}
      }
    }

    if (!localStorage.getItem('sipersedia_barang_list')) {
      localStorage.setItem('sipersedia_barang_list', JSON.stringify([]));
    }
    if (!localStorage.getItem('sipersedia_transaksi_masuk')) {
      localStorage.setItem('sipersedia_transaksi_masuk', JSON.stringify([]));
    }
    if (!localStorage.getItem('sipersedia_transaksi_keluar')) {
      localStorage.setItem('sipersedia_transaksi_keluar', JSON.stringify([]));
    }
    if (!localStorage.getItem(INSTANSI_STORAGE_KEY)) {
      localStorage.setItem(INSTANSI_STORAGE_KEY, JSON.stringify(DEFAULT_INSTANSI_CONFIG));
    }

    const existingTim = localStorage.getItem('sipersedia_tim_list');
    if (!existingTim) {
      localStorage.setItem('sipersedia_tim_list', JSON.stringify(TIM_PEMOHON_LIST));
    } else {
      try {
        const parsedTim = JSON.parse(existingTim);
        if (Array.isArray(parsedTim)) {
          const updatedTim = parsedTim.map((t: any) => ({
            ...t,
            penanggung_jawab: formatNamaPJ(t.penanggung_jawab),
          }));
          localStorage.setItem('sipersedia_tim_list', JSON.stringify(updatedTim));
        }
      } catch {}
    }

    if (!localStorage.getItem('sipersedia_users_list')) {
      localStorage.setItem('sipersedia_users_list', JSON.stringify(mockUsers));
    }

    localStorage.setItem('sipersedia_data_version', DATA_STORE_VERSION);
    return true;
  } catch (e) {
    console.error('[SIMPAN PLN] Gagal inisialisasi data store:', e);
  }
  return false;
}

/**
 * Reset ke mode Uji Coba Bersih dengan data sampel master PLN tanpa transaksi.
 */
export function resetToTestingMode(): void {
  if (typeof window === 'undefined') return;

  localStorage.setItem('sipersedia_barang_list', JSON.stringify(ALL_SAMPLE_BARANG_PLN));
  localStorage.setItem('sipersedia_transaksi_masuk', JSON.stringify([]));
  localStorage.setItem('sipersedia_transaksi_keluar', JSON.stringify([]));
  localStorage.setItem('sipersedia_data_version', DATA_STORE_VERSION);

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('sipersedia_laporan_data_')) {
      localStorage.removeItem(key);
    }
  });

  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('dataStoreReset', { detail: { mode: 'testing' } }));
}

/**
 * Muat data simulasi lengkap (barang PLN + transaksi masuk & keluar contoh).
 */
export function loadSimulationData(): void {
  if (typeof window === 'undefined') return;

  localStorage.setItem('sipersedia_barang_list', JSON.stringify(ALL_SAMPLE_BARANG_PLN));
  localStorage.setItem('sipersedia_transaksi_masuk', JSON.stringify(SAMPLE_TRANSAKSI_MASUK));
  localStorage.setItem('sipersedia_transaksi_keluar', JSON.stringify(SAMPLE_TRANSAKSI_KELUAR));
  localStorage.setItem('sipersedia_data_version', DATA_STORE_VERSION);

  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('dataStoreReset', { detail: { mode: 'simulation' } }));
}

/**
 * Kosongkan seluruh data lokal (0 barang & 0 transaksi).
 */
export function wipeAllData(): void {
  if (typeof window === 'undefined') return;

  localStorage.setItem('sipersedia_barang_list', JSON.stringify([]));
  localStorage.setItem('sipersedia_transaksi_masuk', JSON.stringify([]));
  localStorage.setItem('sipersedia_transaksi_keluar', JSON.stringify([]));
  localStorage.setItem('sipersedia_data_version', DATA_STORE_VERSION);

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('sipersedia_laporan_data_')) {
      localStorage.removeItem(key);
    }
  });

  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('dataStoreReset', { detail: { mode: 'wipe' } }));
}
