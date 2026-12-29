import { For, Show, createContext, useContext, onSettled, type ParentProps } from 'solid-js';
import { Portal, dynamic } from '@solidjs/web';
import { createToastStore, type ToastItem, type ToastStore } from '../../lib/toast/toast';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconInfo,
  IconX,
  IconXCircle,
} from './icons';

const ToastContext = createContext<ToastStore>();

export function ToastProvider(props: ParentProps) {
  const store = createToastStore();
  onSettled(() => () => store.dispose());

  return (
    <ToastContext value={store}>
      {props.children}
      <Portal>
        <div
          class="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-end gap-2 p-4 sm:p-6"
          aria-label="اعلان‌ها"
        >
          <For each={store.toasts()}>
            {(toast) => <ToastCard toast={toast} onDismiss={() => store.dismiss(toast.id)} />}
          </For>
        </div>
      </Portal>
    </ToastContext>
  );
}

export function useToast(): ToastStore {
  return useContext(ToastContext);
}

const TOAST_ICONS = {
  success: IconCheckCircle,
  error: IconXCircle,
  warning: IconAlertTriangle,
  info: IconInfo,
} as const;

const TOAST_ICON_CLASS = {
  success: 'text-success',
  error: 'text-danger',
  warning: 'text-warning',
  info: 'text-primary',
} as const;

function ToastCard(props: { toast: ToastItem; onDismiss: () => void }) {
  const variantClass = () => TOAST_ICON_CLASS[props.toast.variant];
  const Icon = dynamic(() => TOAST_ICONS[props.toast.variant]);

  return (
    <div
      role={props.toast.variant === 'error' ? 'alert' : 'status'}
      class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-surface-elevated p-4 shadow-popover"
    >
      <span class={['mt-0.5 shrink-0', variantClass()]}>
        <Icon class="h-5 w-5" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-fg">{props.toast.title}</p>
        <Show when={props.toast.message}>
          {(message) => <p class="mt-1 text-sm leading-relaxed text-muted">{message()}</p>}
        </Show>
      </div>
      <button
        type="button"
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label="بستن اعلان"
        onClick={() => props.onDismiss()}
      >
        <IconX class="h-4 w-4" />
      </button>
    </div>
  );
}
