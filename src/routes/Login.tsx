import { Title } from '@solidjs/meta';
import { Show, createEffect } from 'solid-js';
import { useNavigate, useSearchParams } from '@solidjs/router';
import { BrandMark } from '../components/ui/BrandMark';
import { FullPageLoader } from '../components/ui/FullPageLoader';
import { Alert } from '../components/ui/Alert';
import { IconFileCheck, IconScanFace, IconShield, IconSliders } from '../components/ui/icons';
import { LoginForm } from '../features/auth/components/LoginForm';
import { useAuth } from '../features/auth/auth.context';
import type { LoginCredentials } from '../features/auth/auth.types';
import { sanitizeRedirect } from '../lib/routes';

export default function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectTarget = () => sanitizeRedirect(searchParams.redirect);
  const status = () => auth.state().status;
  const notice = () => {
    const state = auth.state();
    return state.status === 'unauthenticated' ? state.notice : undefined;
  };

  createEffect(
    () => status(),
    (current) => {
      if (current === 'authenticated') {
        navigate(redirectTarget(), { replace: true });
      }
    },
  );

  async function handleLogin(credentials: LoginCredentials): Promise<void> {
    await auth.login(credentials);
    navigate(redirectTarget(), { replace: true });
  }

  return (
    <>
      <Title>ورود · دابی</Title>
      <Show
        when={status() === 'unauthenticated'}
        fallback={
          <FullPageLoader
            message={
              status() === 'loading' ? 'در حال بررسی نشست شما…' : 'در حال انتقال به میز کار…'
            }
          />
        }
      >
        <main class="grid min-h-screen bg-bg lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <aside class="hidden border-e border-border bg-surface p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
            <div class="flex items-center gap-3">
              <BrandMark class="h-10 w-10" />
              <div>
                <p class="text-base font-semibold text-fg">دابی</p>
                <p class="text-xs text-muted">مدیریت وری‌داک</p>
              </div>
            </div>

            <div class="max-w-md">
              <p class="text-xs font-semibold text-primary">کنسول مدیریت</p>
              <h1 class="mt-4 text-3xl font-semibold leading-tight text-fg">
                مدیریت تشخیص پرتره و اعتبارسنجی مدارک
              </h1>
              <p class="mt-4 text-sm leading-relaxed text-muted">
                آستانه‌های تشخیص پرتره را با اطمینان تنظیم کنید، تغییرات را پیش از ذخیره
                آزمایش کنید و بررسی پرتره و مدارک را روی سرویس وری‌داک اجرا نمایید.
              </p>

              <ul class="mt-8 space-y-4 text-sm text-fg">
                <li class="flex items-start gap-3">
                  <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <IconSliders class="h-4 w-4" />
                  </span>
                  <span>
                    <span class="block font-medium">کنترل نسخه‌بندی‌شده آستانه‌ها</span>
                    <span class="block text-muted">
                      مدیریت کامل هر هشت پارامتر تشخیص پرتره.
                    </span>
                  </span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <IconScanFace class="h-4 w-4" />
                  </span>
                  <span>
                    <span class="block font-medium">پیش‌نمایش و بررسی پرتره</span>
                    <span class="block text-muted">
                      ارزیابی بازنویسی‌های موقت بدون تغییر در تنظیمات ذخیره‌شده.
                    </span>
                  </span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <IconFileCheck class="h-4 w-4" />
                  </span>
                  <span>
                    <span class="block font-medium">اعتبارسنجی مدارک</span>
                    <span class="block text-muted">
                      ارسال تصاویر مدارک همراه با اطلاعات مرجع مورد اعتماد.
                    </span>
                  </span>
                </li>
              </ul>
            </div>

            <p class="flex items-center gap-2 text-xs text-muted">
              <IconShield class="h-4 w-4" />
              نشست مدیریتی مبتنی بر کوکی · <bdi dir="ltr">HttpOnly</bdi> · محافظت‌شده با{' '}
              <bdi dir="ltr">SameSite</bdi>
            </p>
          </aside>

          <section class="flex items-center justify-center px-4 py-10 sm:px-8">
            <div class="w-full max-w-sm">
              <div class="mb-8 flex items-center gap-3 lg:hidden">
                <BrandMark class="h-10 w-10" />
                <div>
                  <p class="text-base font-semibold text-fg">دابی</p>
                  <p class="text-xs text-muted">مدیریت وری‌داک</p>
                </div>
              </div>

              <div class="mb-7">
                <h2 class="text-2xl font-semibold text-fg">ورود به سامانه</h2>
                <p class="mt-1.5 text-sm text-muted">
                  برای ادامه، اطلاعات حساب مدیر وری‌داک خود را وارد کنید.
                </p>
              </div>

              <Show when={notice()}>
                {(message) => (
                  <Alert variant="warning" class="mb-5">
                    {message()}
                  </Alert>
                )}
              </Show>

              <LoginForm onSubmit={handleLogin} />
            </div>
          </section>
        </main>
      </Show>
    </>
  );
}
