import { Spinner } from './Spinner';

export interface FullPageLoaderProps {
  message?: string;
}

export function FullPageLoader(props: FullPageLoaderProps) {
  return (
    <div class="flex min-h-screen items-center justify-center bg-bg px-4">
      <div class="flex flex-col items-center gap-4 text-center" role="status" aria-live="polite">
        <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Spinner class="h-5 w-5" />
        </div>
        <p class="text-sm font-medium text-muted">{props.message ?? 'در حال بارگذاری…'}</p>
      </div>
    </div>
  );
}
