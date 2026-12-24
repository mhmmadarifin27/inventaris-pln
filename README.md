# ⚡ SIMPAN PLN — Sistem Informasi Manajemen Persediaan
### PT PLN (Persero) · Manajemen Gudang Material, APP, K3L & ATK

Aplikasi web modern untuk pencatatan, pemantauan, dan pelaporan barang persediaan serta material operasional **PT PLN (Persero)**.

---

## 🚀 Teknologi Utama

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Library**: [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Cloud Database**: [Supabase](https://supabase.com/)
- **Deployment Platform**: [Vercel](https://vercel.com/)

---

## 💻 Menjalankan di Lokal (Development)

1. Pastikan **Node.js** (v18 ke atas) telah terinstal di komputer.
2. Siapkan file `.env.local` berdasarkan `.env.example` dan pastikan skema di `supabase-schema.sql` sudah dijalankan di Supabase SQL Editor.
3. Instal dependensi & jalankan server development:
   ```bash
   npm install
   npm run dev
   ```
4. Buka browser dan akses [http://localhost:3000](http://localhost:3000).

### Akun Login Awal (Default)
- **Administrator Gudang**: `admin@pln.co.id` (atau username `admin`) — password: `pln123`
- **Pegawai PLN**: `pegawai@pln.co.id` (atau username `pegawai`) — password: `pln123`

*(Anda dapat mengubah password, menambah user, serta menyesuaikan identitas unit PLN, Kop Surat, dan Pejabat Penandatangan melalui menu **Pengaturan** & **Manajemen User**.)*

---

## 🌐 Cara Hosting ke Vercel

1. Push repositori ini ke GitHub.
2. Buka [https://vercel.com](https://vercel.com) → **Add New...** → **Project**, lalu pilih repositori Anda.
3. Tambahkan Environment Variables di Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Klik **Deploy**.

---

## 📋 Fitur Utama SIMPAN PLN

1. **Dashboard Eksekutif**: Statistik stok material & ATK, transaksi masuk/keluar, dan grafik arus persediaan.
2. **Master Data Lengkap**: Kelola Data Barang/Material, Kategori, Satuan, dan Lokasi Gudang/Rak.
3. **Transaksi Masuk**: Pencatatan barang masuk dari Pengadaan/Pembelian, Droping Unit Induk, atau Transfer Antar Gudang beserta cetak **Bukti Penerimaan Barang** dengan Kop Surat PLN resmi.
4. **Permintaan & Pengeluaran Barang (SPB)**: Pencatatan permintaan per bidang/bagian PLN (`Operasi & Pemeliharaan Jaringan`, `Konstruksi`, `Transaksi Energi`, `K3L`, `Keuangan & Umum`, dll.) dan cetak **Surat Permintaan Barang (SPB)**.
5. **Kartu Kendali Persediaan**: Buku besar mutasi per barang secara otomatis dan cetak kartu kendali format A4 landscape.
6. **Laporan Persediaan & Stock Opname**: Rekapitulasi saldo awal, penerimaan, pengeluaran, saldo akhir, rincian pengeluaran per bidang dinamis, dan cetak **Berita Acara Hasil Opname Phisik**.
7. **Pengaturan Dinamis**: Kustomisasi identitas Unit PLN, alamat, kota tanggal cetak, Pejabat Penandatangan, dan daftar Bidang langsung dari antarmuka web (tersinkron ke Supabase).
