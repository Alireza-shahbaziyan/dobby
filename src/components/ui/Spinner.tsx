import { Show } from 'solid-js';

export interface SpinnerProps {
  class?: string;
  label?: string;
}

export function Spinner(props: SpinnerProps) {
  return (
    <>
      <svg
        class={['animate-spin', props.class ?? 'h-4 w-4']}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" class="opacity-25" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
        />
      </svg>
      <Show when={props.label}>
        <span class="sr-only" role="status">
          {props.label}
        </span>
      </Show>
    </>
  );
}
