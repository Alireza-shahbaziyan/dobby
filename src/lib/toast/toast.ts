import { createSignal } from 'solid-js';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastInput {
  variant?: ToastVariant;
  title: string;
  message?: string;
  durationMs?: number;
}

export interface ToastItem {
  id: number;
  variant: ToastVariant;
  title: string;
  message?: string;
}

export interface ToastStore {
  toasts: () => ToastItem[];
  notify(input: ToastInput): number;
  dismiss(id: number): void;
  dispose(): void;
}

export function createToastStore(): ToastStore {
  const [toasts, setToasts] = createSignal<ToastItem[]>([]);
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  let nextId = 1;

  function dismiss(id: number): void {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }

  function notify(input: ToastInput): number {
    const id = nextId++;
    const item: ToastItem = {
      id,
      variant: input.variant ?? 'info',
      title: input.title,
    };
    if (input.message !== undefined) item.message = input.message;
    setToasts((list) => [...list, item]);

    const duration = input.durationMs ?? (item.variant === 'error' ? 8000 : 5000);
    if (duration > 0) {
      const timer = setTimeout(() => {
        timers.delete(id);
        dismiss(id);
      }, duration);
      timers.set(id, timer);
    }
    return id;
  }

  function dispose(): void {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
  }

  return { toasts, notify, dismiss, dispose };
}
