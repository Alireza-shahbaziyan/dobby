import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  type Component,
  type ParentProps,
} from 'solid-js';
import { dynamic } from '@solidjs/web';
import { useLinkState, useLocation, useNavigate } from '@solidjs/router';
import { BrandMark } from '../ui/BrandMark';
import { Button } from '../ui/Button';
import { ThemeSelector } from './ThemeSelector';
import {
  IconDashboard,
  IconEye,
  IconFileCheck,
  IconLock,
  IconLogout,
  IconMenu,
  IconScanFace,
  IconSliders,
  IconX,
  type IconProps,
} from '../ui/icons';
import { useAuth } from '../../features/auth/auth.context';
import { useToast } from '../ui/ToastProvider';
import { getErrorMessage } from '../../lib/api/api-error';
import { ROUTES } from '../../lib/routes';

interface NavItem {
  href: string;
  label: string;
  icon: Component<IconProps>;
}

interface NavSection {
  label: string;
  items: readonly NavItem[];
}

const NAV_SECTIONS: readonly NavSection[] = [
  {
    label: 'فضای کاری',
    items: [{ href: ROUTES.overview, label: 'نمای کلی', icon: IconDashboard }],
  },
  {
    label: 'پرتره',
    items: [
      { href: ROUTES.portraitSettings, label: 'تنظیمات پرتره', icon: IconSliders },
      { href: ROUTES.portraitPreview, label: 'پیش‌نمایش پرتره', icon: IconEye },
      {
        href: ROUTES.portraitVerification,
        label: 'بررسی پرتره',
        icon: IconScanFace,
      },
    ],
  },
  {
    label: 'مدارک',
    items: [
      {
        href: ROUTES.documentVerification,
        label: 'اعتبارسنجی مدارک',
        icon: IconFileCheck,
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);

function NavLink(props: { item: NavItem; onNavigate?: () => void }) {
  const link = useLinkState(() => props.item.href);
  const Icon = dynamic(() => props.item.icon);

  return (
    <a
      href={props.item.href}
      onClick={() => props.onNavigate?.()}
      class={[
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        link.active()
          ? 'bg-primary-soft text-primary'
          : 'text-muted hover:bg-surface-elevated hover:text-fg',
      ]}
    >
      <Icon class="h-4 w-4 shrink-0" />
      <span class="truncate">{props.item.label}</span>
    </a>
  );
}

function SidebarContent(props: { onNavigate?: () => void }) {
  return (
    <div class="flex h-full flex-col">
      <div class="flex h-16 items-center gap-3 border-b border-border px-5">
        <BrandMark />
        <div class="min-w-0">
          <p class="text-sm font-semibold text-fg">دابی</p>
          <p class="text-xs text-muted">مدیریت وری‌داک</p>
        </div>
      </div>

      <nav class="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="ناوبری اصلی">
        <For each={NAV_SECTIONS}>
          {(section) => (
            <div>
              <p class="px-3 pb-2 text-[11px] font-semibold text-muted">{section.label}</p>
              <ul class="space-y-1">
                <For each={section.items}>
                  {(item) => (
                    <li>
                      <NavLink item={item} onNavigate={props.onNavigate} />
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </For>
      </nav>

      <div class="border-t border-border p-4">
        <div class="flex items-start gap-2 rounded-lg bg-surface-elevated p-3 text-xs leading-relaxed text-muted">
          <IconLock class="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          <span>
            نشست شما با کوکی <bdi dir="ltr">HttpOnly</bdi> سرویس وری‌داک محافظت می‌شود.
          </span>
        </div>
      </div>
    </div>
  );
}

export function AppShell(props: ParentProps) {
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [loggingOut, setLoggingOut] = createSignal(false);

  const currentLabel = createMemo(() => {
    const path = location.pathname;
    const item = ALL_NAV_ITEMS.find(
      (candidate) =>
        candidate.href === path ||
        (candidate.href !== ROUTES.overview && path.startsWith(`${candidate.href}/`)),
    );
    return item?.label ?? 'دابی';
  });

  const admin = () => {
    const state = auth.state();
    return state.status === 'authenticated' ? state.admin : null;
  };

  const initials = () => {
    const current = admin();
    return current ? current.username.slice(0, 2).toUpperCase() : '?';
  };

  createEffect(
    () => mobileOpen(),
    (open) => {
      if (!open) return;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setMobileOpen(false);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', onKeyDown);
      };
    },
  );

  async function handleLogout(): Promise<void> {
    if (loggingOut()) return;
    setLoggingOut(true);
    try {
      await auth.logout();
      navigate(ROUTES.login, { replace: true });
      toast.notify({
        variant: 'success',
        title: 'از حساب خارج شدید',
        message: 'نشست مدیریتی شما پایان یافت.',
      });
    } catch (error) {
      toast.notify({
        variant: 'error',
        title: 'خروج از حساب ناموفق بود',
        message: getErrorMessage(error),
      });
      setLoggingOut(false);
    }
  }

  return (
    <div class="min-h-screen bg-bg text-fg lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside class="sticky top-0 hidden h-screen border-e border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      <div class="flex min-h-screen min-w-0 flex-col">
        <header class="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
          <div class="flex min-w-0 items-center gap-3">
            <button
              type="button"
              class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-fg transition-colors hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
              aria-label="باز کردن منوی ناوبری"
              aria-expanded={mobileOpen() ? 'true' : 'false'}
              aria-controls="mobile-sidebar"
              onClick={() => setMobileOpen(true)}
            >
              <IconMenu class="h-5 w-5" />
            </button>
            <div class="min-w-0">
              <p class="text-[11px] font-medium text-muted">دابی</p>
              <p class="truncate text-sm font-semibold text-fg">{currentLabel()}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3">
            <ThemeSelector />
            <div class="hidden h-8 w-px bg-border sm:block" aria-hidden="true" />
            <div class="hidden items-center gap-2.5 sm:flex">
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
                aria-hidden="true"
              >
                {initials()}
              </span>
              <div class="hidden min-w-0 md:block">
                <p class="max-w-[10rem] truncate text-sm font-medium text-fg">
                  <bdi>{admin()?.username ?? '—'}</bdi>
                </p>
                <p class="text-xs text-muted">مدیر</p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={loggingOut()}
              onClick={() => void handleLogout()}
              aria-label="خروج از حساب"
            >
              <Show when={!loggingOut()}>
                <IconLogout class="icon-flip-rtl h-4 w-4" />
              </Show>
              <span class="hidden sm:inline">خروج از حساب</span>
            </Button>
          </div>
        </header>

        <main id="main-content" class="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div class="mx-auto w-full max-w-6xl">{props.children}</div>
        </main>
      </div>

      <Show when={mobileOpen()}>
        <div
          class="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="ناوبری"
        >
          <div
            class="absolute inset-0 bg-overlay"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            id="mobile-sidebar"
            class="absolute inset-y-0 start-0 w-72 max-w-[85vw] border-e border-border bg-surface shadow-popover"
          >
            <button
              type="button"
              class="absolute end-3 top-3.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label="بستن منوی ناوبری"
              onClick={() => setMobileOpen(false)}
            >
              <IconX class="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      </Show>
    </div>
  );
}
