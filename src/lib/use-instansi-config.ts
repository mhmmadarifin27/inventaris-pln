'use client';

import { useState, useEffect } from 'react';
import { DEFAULT_INSTANSI_CONFIG, getStoredInstansiConfig, type InstansiConfig } from '@/types';

/**
 * Mengambil konfigurasi unit PLN & pejabat penandatangan dari localStorage
 * dan otomatis memperbarui komponen saat berubah lewat menu Pengaturan atau sinkronisasi cloud.
 */
export function useInstansiConfig(): InstansiConfig {
  const [config, setConfig] = useState<InstansiConfig>(DEFAULT_INSTANSI_CONFIG);

  useEffect(() => {
    const sync = () => {
      const next = getStoredInstansiConfig();
      setConfig((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next
      );
    };
    sync();

    window.addEventListener('instansiConfigUpdated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('instansiConfigUpdated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return config;
}
