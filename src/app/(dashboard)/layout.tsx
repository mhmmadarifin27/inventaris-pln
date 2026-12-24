'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { initOrMigrateStore } from '@/lib/data-management';
import { syncAllMasterData } from '@/lib/master-sync';
import { useInstansiConfig } from '@/lib/use-instansi-config';
import { cn } from '@/lib/utils';

const ADMIN_ONLY_ROUTES = [
  '/users',
  '/transaksi-masuk',
  '/laporan',
  '/kartu-kendali',
  '/kategori',
  '/satuan',
  '/lokasi',
];

interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  bidang: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const instansi = useInstansiConfig();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const lastUserJsonRef = useRef<string | null>(null);

  const handleToggleCollapse = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  // Inisialisasi sesi, migrasi lokal, sync cloud & event listener sekali saat mount
  useEffect(() => {
    const loadUser = () => {
      const stored = localStorage.getItem('sipersedia_user');
      if (!stored) {
        lastUserJsonRef.current = null;
        router.replace('/login');
        return;
      }
      if (stored === lastUserJsonRef.current) {
        setIsLoading(false);
        return;
      }
      try {
        const parsed = JSON.parse(stored);
        lastUserJsonRef.current = stored;
        setUser(parsed);
      } catch {
        lastUserJsonRef.current = null;
        router.replace('/login');
        return;
      }
      setIsLoading(false);
    };

    loadUser();

    // Inisialisasi awal / migrasi data bersih ke skema PLN
    initOrMigrateStore();

    // Sinkronkan daftar master & konfigurasi instansi antar perangkat via Supabase
    syncAllMasterData();
    const masterSyncInterval = setInterval(() => {
      syncAllMasterData();
    }, 15000);

    const handleProfileUpdate = (e?: Event) => {
      if (e && e.type === 'storage') {
        if (!(e instanceof StorageEvent)) return;
        if (e.key && e.key !== 'sipersedia_user') return;
      }
      loadUser();
    };

    let savedTitle = '';
    const handleBeforePrint = () => {
      savedTitle = document.title;
      document.title = ' ';
    };
    const handleAfterPrint = () => {
      if (savedTitle) {
        document.title = savedTitle;
      }
    };

    window.addEventListener('storage', handleProfileUpdate);
    window.addEventListener('profileUpdated', handleProfileUpdate);
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      clearInterval(masterSyncInterval);
      window.removeEventListener('storage', handleProfileUpdate);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [router]);

  // Proteksi rute khusus admin + tutup drawer mobile saat rute berpindah
  useEffect(() => {
    setIsMobileSidebarOpen(false);
    if (user && user.role !== 'admin' && ADMIN_ONLY_ROUTES.some((r) => pathname.startsWith(r))) {
      router.replace('/dashboard');
    }
  }, [pathname, user, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50/70 via-[#f8fafc] to-yellow-50/40">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-white p-2 shadow-xl flex items-center justify-center ring-4 ring-pln-yellow/40">
            <img src="/images/logo-pln.svg" alt="Logo PLN" className="w-full h-full object-contain animate-pulse" />
          </div>
          <div className="text-center">
            <h3 className="text-sm font-extrabold text-pln-blue tracking-wide">{instansi.nama_aplikasi}</h3>
            <p className="text-[11px] text-pln-blue-700 font-bold mt-0.5 uppercase">{instansi.tagline}</p>
            <p className="text-xs text-dark-400 font-medium">{instansi.nama_instansi} · Memuat sistem...</p>
          </div>
          <div className="w-36 h-1.5 bg-dark-200 rounded-full overflow-hidden shadow-inner">
            <div className="h-full bg-gradient-to-r from-pln-blue via-pln-teal to-pln-yellow w-2/3 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onToggleCollapse={handleToggleCollapse}
        onCloseMobile={handleCloseMobile}
        userRole={user.role}
      />

      <div
        className={cn(
          'flex-1 flex flex-col min-w-0 transition-all duration-300',
          isSidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'
        )}
      >
        <Header
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
          userName={user.name}
          userRole={user.role}
          userBidang={user.bidang}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
