import { Title } from '@solidjs/meta';
import { For } from 'solid-js';
import type { Component } from 'solid-js';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import {
  IconArrowLeft,
  IconEye,
  IconFileCheck,
  IconScanFace,
  IconSliders,
  type IconProps,
} from '../components/ui/icons';
import { useAuth } from '../features/auth/auth.context';
import { getConfig } from '../lib/config';
import { formatNumber } from '../lib/utils/format';
import { ROUTES } from '../lib/routes';

interface Capability {
  title: string;
  description: string;
  href: string;
  icon: Component<IconProps>;
  note?: string;
}

const CAPABILITIES: readonly Capability[] = [
  {
    title: 'تنظیمات پرتره',
    description:
      'مرور و تنظیم هر هشت آستانه تشخیص پرتره با کنترل هم‌زمانی نسخه، بازنشانی هر فیلد به پیش‌فرض و بازنشانی تأییدشده سرور.',
    href: ROUTES.portraitSettings,
    icon: IconSliders,
  },
  {
    title: 'پیش‌نمایش پرتره',
    description:
      'تصویری را بارگذاری کنید و آن را با آستانه‌های فعال یا بازنویسی‌های موقت ارزیابی نمایید. درخواست پیش‌نمایش هرگز تغییری ذخیره یا اعمال نمی‌کند.',
    href: ROUTES.portraitPreview,
    icon: IconEye,
  },
  {
    title: 'بررسی پرتره',
    description:
      'با استفاده از آستانه‌های ذخیره‌شده فعلی تشخیص دهید که آیا تصویر بارگذاری‌شده یک پرتره شخصی تک‌نفره قابل قبول است.',
    href: ROUTES.portraitVerification,
    icon: IconScanFace,
  },
  {
    title: 'اعتبارسنجی مدارک',
    description:
      'حداکثر پنج تصویر مدرک را همراه با اطلاعات مرجع مورد اعتماد ارسال کنید. سرور درخواست را اعتبارسنجی می‌کند و فعلاً نتیجه غیرقطعی برمی‌گرداند.',
    href: ROUTES.documentVerification,
    icon: IconFileCheck,
    note: 'سرور آزمایشی',
  },
];

export default function Overview() {
  const auth = useAuth();

  const admin = () => {
    const state = auth.state();
    return state.status === 'authenticated' ? state.admin : null;
  };

  return (
    <>
      <Title>نمای کلی · دابی</Title>
      <PageHeader
        title="نمای کلی"
        description="کنسول مدیریت سرویس اعتبارسنجی هویت وری‌داک. یک بخش را انتخاب کنید تا آستانه‌های پرتره را مدیریت کنید یا بررسی‌ها را اجرا نمایید."
      />

      <div class="grid gap-4 sm:grid-cols-2">
        <For each={CAPABILITIES}>
          {(capability) => {
            const Icon = capability.icon;
            return (
              <a
                href={capability.href}
                class="group flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-card transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-6"
              >
                <div class="flex items-start justify-between gap-3">
                  <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon class="h-5 w-5" />
                  </span>
                  {capability.note ? <Badge variant="warning">{capability.note}</Badge> : null}
                </div>
                <h2 class="mt-4 text-base font-semibold text-fg">{capability.title}</h2>
                <p class="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
                  {capability.description}
                </p>
                <span class="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  ورود به بخش
                  <IconArrowLeft class="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                </span>
              </a>
            );
          }}
        </For>
      </div>

      <Card class="mt-6 p-5 sm:p-6">
        <h2 class="text-base font-semibold text-fg">نشست و سرویس</h2>
        <dl class="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt class="text-xs font-medium text-muted">مدیر</dt>
            <dd class="mt-1 text-sm font-medium text-fg">
              <bdi>{admin()?.username ?? '—'}</bdi>
            </dd>
            <dd class="text-xs text-muted">
              شناسه حساب {admin() ? formatNumber(admin()!.id, 0) : '—'}
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-muted">نشانی پایه API</dt>
            <dd class="mt-1 break-all font-mono text-sm text-fg" dir="ltr">
              {getConfig().apiBaseUrl}
            </dd>
            <dd class="text-xs text-muted">
              نشست کوکی · <bdi dir="ltr">HttpOnly</bdi>
            </dd>
          </div>
          <div>
            <dt class="text-xs font-medium text-muted">خط پردازش اعتبارسنجی</dt>
            <dd class="mt-1.5">
              <Badge variant="warning">سرور آزمایشی · خروجی غیرقطعی</Badge>
            </dd>
            <dd class="mt-1 text-xs leading-relaxed text-muted">
              اعتبارسنجی درخواست فعال است؛ <bdi dir="ltr">OCR</bdi> و تطبیق هنوز پیاده‌سازی نشده‌اند.
            </dd>
          </div>
        </dl>
      </Card>
    </>
  );
}
