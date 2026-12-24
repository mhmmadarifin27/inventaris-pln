import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIGUDA — Sistem Informasi Gudang PLN Indonesia Power UBP Keramasan',
  description: 'SIGUDA (Sistem Informasi Gudang) PT PLN Indonesia Power UBP Keramasan. Kelola inventaris material & ATK, transaksi masuk/keluar, kartu kendali, dan laporan persediaan.',
  keywords: ['SIGUDA', 'PLN Indonesia Power', 'UBP Keramasan', 'persediaan', 'gudang material', 'inventaris PLN'],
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
