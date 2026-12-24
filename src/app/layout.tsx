import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIMPAN PLN — Sistem Informasi Manajemen Persediaan PT PLN (Persero)',
  description: 'SIMPAN PLN (Sistem Informasi Manajemen Persediaan PT PLN (Persero)). Kelola inventaris material & ATK, transaksi masuk/keluar, kartu kendali, dan laporan persediaan bulanan.',
  keywords: ['PLN', 'PT PLN (Persero)', 'persediaan', 'gudang material', 'SIMPAN PLN', 'inventaris PLN'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#f8fafc] text-dark-800 antialiased selection:bg-pln-blue selection:text-white">
        {children}
      </body>
    </html>
  );
}
