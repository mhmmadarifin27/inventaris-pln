import { DEFAULT_INSTANSI_CONFIG, type InstansiConfig } from '~/types/inventory';

const STORAGE_KEY = 'siguda_instansi_config';

export function useInstansi() {
  const config = useState<InstansiConfig>('siguda_instansi', () => ({ ...DEFAULT_INSTANSI_CONFIG }));
  const loaded = useState<boolean>('siguda_instansi_loaded', () => false);

  const normalize = (incoming?: Partial<InstansiConfig> | null): InstansiConfig => {
    if (!incoming) return { ...DEFAULT_INSTANSI_CONFIG };
    const isOldDefault = incoming.nama_aplikasi === 'SIMPAN PLN';
    return {
      ...DEFAULT_INSTANSI_CONFIG,
      ...incoming,
      ...(isOldDefault
        ? {
            nama_aplikasi: DEFAULT_INSTANSI_CONFIG.nama_aplikasi,
            tagline: DEFAULT_INSTANSI_CONFIG.tagline,
            nama_instansi: DEFAULT_INSTANSI_CONFIG.nama_instansi,
            nama_unit: DEFAULT_INSTANSI_CONFIG.nama_unit,
            kode_unit: DEFAULT_INSTANSI_CONFIG.kode_unit,
          }
        : {}),
      pejabat_kpb: {
        ...DEFAULT_INSTANSI_CONFIG.pejabat_kpb,
        ...(incoming.pejabat_kpb || {}),
      },
      pengelola_persediaan: {
        ...DEFAULT_INSTANSI_CONFIG.pengelola_persediaan,
        ...(incoming.pengelola_persediaan || {}),
      },
    };
  };

  const fetchInstansi = async () => {
    if (import.meta.client && !loaded.value) {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) config.value = normalize(JSON.parse(cached));
      } catch {}
    }

    try {
      const res = await $fetch<{ data: InstansiConfig | null }>('/api/instansi-config');
      if (res?.data) {
        const merged = normalize(res.data);
        config.value = merged;
        if (import.meta.client) localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
    } catch {}
    loaded.value = true;
  };

  const saveInstansi = async (next: InstansiConfig) => {
    const merged = normalize(next);
    await $fetch('/api/instansi-config', { method: 'POST', body: merged });
    config.value = merged;
    if (import.meta.client) localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  };

  return { config, fetchInstansi, saveInstansi };
}
