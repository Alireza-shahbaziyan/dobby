export interface BrandMarkProps {
  class?: string;
}

export function BrandMark(props: BrandMarkProps) {
  return (
    <span
      class={[
        'inline-flex items-center justify-center rounded-xl bg-primary text-on-primary',
        props.class ?? 'h-9 w-9',
      ]}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5 4.5h8.2a5.5 5.5 0 0 1 5.4 4.5c.2 1.2.2 2.4 0 3.6a5.5 5.5 0 0 1-5.4 4.5H5V4.5Z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <path d="M8.5 9h3.2a3 3 0 0 1 0 6H8.5V9Z" fill="currentColor" />
      </svg>
    </span>
  );
}
