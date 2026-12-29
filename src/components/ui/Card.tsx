import type { ParentProps } from 'solid-js';

export interface CardProps extends ParentProps {
  class?: string;
}

export function Card(props: CardProps) {
  return (
    <div class={['rounded-2xl border border-border bg-surface shadow-card', props.class]}>
      {props.children}
    </div>
  );
}
