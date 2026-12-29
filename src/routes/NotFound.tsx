import { Title } from '@solidjs/meta';
import { BrandMark } from '../components/ui/BrandMark';
import { ROUTES } from '../lib/routes';

export default function NotFound() {
  return (
    <>
      <Title>صفحه پیدا نشد · دابی</Title>
      <main class="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
        <div class="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <div class="flex justify-center">
            <BrandMark class="h-11 w-11" />
          </div>
          <p class="mt-5 text-xs font-semibold text-primary">خطای ۴۰۴</p>
          <h1 class="mt-2 text-2xl font-semibold text-fg">صفحه پیدا نشد</h1>
          <p class="mt-2 text-sm leading-relaxed text-muted">
            صفحه‌ای که به دنبال آن هستید وجود ندارد یا ممکن است جابه‌جا شده باشد.
          </p>
          <a
            href={ROUTES.overview}
            class="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            بازگشت به میز کار
          </a>
        </div>
      </main>
    </>
  );
}
