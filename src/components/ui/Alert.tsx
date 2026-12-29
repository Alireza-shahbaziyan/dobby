import { Show, type ParentProps } from 'solid-js';
import { dynamic } from '@solidjs/web';
import { IconAlertTriangle, IconCheckCircle, IconInfo, IconXCircle } from './icons';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps extends ParentProps {
  variant?: AlertVariant;
  title?: string;
  class?: string;
}

const VARIANT_CLASS: Record<AlertVariant, string> = {
  info: 'bg-primary-soft',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
};

const ICON_CLASS: Record<AlertVariant, string> = {
  info: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
};

const ALERT_ICONS = {
  info: IconInfo,
  success: IconCheckCircle,
  warning: IconAlertTriangle,
  danger: IconXCircle,
} as const;

export function Alert(props: AlertProps) {
  const variant = () => props.variant ?? 'info';
  const Icon = dynamic(() => ALERT_ICONS[variant()]);

  return (
    <div
      role={variant() === 'danger' || variant() === 'warning' ? 'alert' : 'status'}
      class={[
        'flex items-start gap-3 rounded-xl border border-border p-4 text-sm text-fg',
        VARIANT_CLASS[variant()],
        props.class,
      ]}
    >
      <span class={['mt-0.5 shrink-0', ICON_CLASS[variant()]]}>
        <Icon class="h-5 w-5" />
      </span>
      <div class="min-w-0 flex-1">
        <Show when={props.title}>
          <p class="font-semibold">{props.title}</p>
        </Show>
        <div class={['leading-relaxed', props.title ? 'mt-1 text-fg/90' : undefined]}>
          {props.children}
        </div>
      </div>
    </div>
  );
}
