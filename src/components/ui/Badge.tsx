import type { ParentProps } from 'solid-js';

export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'danger' | 'warning';

export interface BadgeProps extends ParentProps {
  variant?: BadgeVariant;
  class?: string;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  neutral: 'border-border bg-surface-elevated text-muted',
  primary: 'border-transparent bg-primary-soft text-primary',
  success: 'border-transparent bg-success-soft text-success-fg',
  danger: 'border-transparent bg-danger-soft text-danger-fg',
  warning: 'border-transparent bg-warning-soft text-warning-fg',
};

export function Badge(props: BadgeProps) {
  return (
    <span
      class={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none',
        VARIANT_CLASS[props.variant ?? 'neutral'],
        props.class,
      ]}
    >
      {props.children}
    </span>
  );
}
