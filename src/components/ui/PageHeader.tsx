import type { ParentProps } from 'solid-js';

export interface PageHeaderProps extends ParentProps {
  title: string;
  description?: string;
}

export function PageHeader(props: PageHeaderProps) {
  return (
    <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        <h1 class="text-2xl font-semibold text-fg">{props.title}</h1>
        {props.description ? (
          <p class="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{props.description}</p>
        ) : null}
      </div>
      {props.children ? <div class="flex flex-wrap items-center gap-2">{props.children}</div> : null}
    </header>
  );
}
