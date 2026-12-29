import { Show, createEffect, createUniqueId, type ParentProps } from 'solid-js';
import { Portal, type JSX } from '@solidjs/web';

export interface ModalProps extends ParentProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: JSX.Element;
  busy?: boolean;
  size?: 'sm' | 'md';
}

export function Modal(props: ModalProps) {
  const titleId = createUniqueId();
  const descriptionId = createUniqueId();
  let panel: HTMLDivElement | undefined;
  let previouslyFocused: HTMLElement | null = null;

  createEffect(
    () => props.open,
    (open) => {
      if (!open) return;

      previouslyFocused =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      queueMicrotask(() => {
        if (panel?.isConnected) panel.focus();
      });

      return () => {
        document.body.style.overflow = previousOverflow;
        if (previouslyFocused?.isConnected) previouslyFocused.focus();
        previouslyFocused = null;
      };
    },
  );

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (!props.busy) {
        event.preventDefault();
        props.onClose();
      }
      return;
    }

    if (event.key !== 'Tab' || !panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null || element === document.activeElement);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <Show when={props.open}>
      <Portal>
        <div
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="presentation"
          onKeyDown={handleKeyDown}
        >
          <div
            class="absolute inset-0 bg-overlay"
            aria-hidden="true"
            onClick={() => {
              if (!props.busy) props.onClose();
            }}
          />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={props.description ? descriptionId : undefined}
            tabindex="-1"
            class={[
              'relative z-10 w-full rounded-2xl border border-border bg-surface p-6 shadow-popover focus:outline-none',
              props.size === 'sm' ? 'max-w-md' : 'max-w-lg',
            ]}
          >
            <h2 id={titleId} class="text-lg font-semibold text-fg">
              {props.title}
            </h2>
            <Show when={props.description}>
              {(description) => (
                <p id={descriptionId} class="mt-1.5 text-sm text-muted">
                  {description()}
                </p>
              )}
            </Show>
            <div class="mt-4 text-sm text-fg">{props.children}</div>
            <Show when={props.footer}>
              {(footer) => <div class="mt-6 flex flex-wrap justify-end gap-2">{footer()}</div>}
            </Show>
          </div>
        </div>
      </Portal>
    </Show>
  );
}
