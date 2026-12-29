import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50';

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover border border-transparent',
  secondary: 'bg-surface text-fg border border-border-strong hover:bg-surface-elevated',
  danger: 'bg-danger text-on-primary border border-transparent hover:opacity-90',
  ghost: 'bg-transparent text-fg border border-transparent hover:bg-surface-elevated',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

export function Button(props: ButtonProps) {
  const rest = omit(props, 'variant', 'size', 'loading', 'class', 'children');
  const variant = () => props.variant ?? 'primary';
  const size = () => props.size ?? 'md';

  return (
    <button
      {...rest}
      type={props.type ?? 'button'}
      class={[BASE_CLASS, VARIANT_CLASS[variant()], SIZE_CLASS[size()], props.class]}
      disabled={props.disabled || props.loading}
      aria-busy={props.loading ? 'true' : undefined}
    >
      {props.loading ? <Spinner class="h-4 w-4" /> : null}
      {props.children}
    </button>
  );
}
