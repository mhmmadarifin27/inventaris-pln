export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

export function useToast() {
  const toasts = useState<ToastMessage[]>('siguda_toasts', () => []);

  const show = (type: ToastMessage['type'], message: string, duration = 4000) => {
    const id = Date.now() + Math.random();
    toasts.value = [...toasts.value, { id, type, message }];
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id);
    }, duration);
  };

  const dismiss = (id: number) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };

  return {
    toasts,
    success: (msg: string) => show('success', msg),
    error: (msg: string) => show('error', msg, 5500),
    info: (msg: string) => show('info', msg),
    dismiss,
  };
}
