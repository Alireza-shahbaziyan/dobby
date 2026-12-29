import { Title } from '@solidjs/meta';
import { For, Show, createSignal, onSettled } from 'solid-js';
import { useBeforeLeave, type BeforeLeaveEventArgs } from '@solidjs/router';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageHeader } from '../components/ui/PageHeader';
import { Spinner } from '../components/ui/Spinner';
import { IconRefresh, IconRotateCcw, IconSave } from '../components/ui/icons';
import { useToast } from '../components/ui/ToastProvider';
import { ThresholdField } from '../features/portrait/components/ThresholdField';
import { thresholdFields } from '../features/portrait/portrait.schema';
import { createPortraitSettingsStore } from '../features/portrait/portrait.store';
import { formatDateTime, formatNumber } from '../lib/utils/format';

export default function PortraitSettings() {
  const store = createPortraitSettingsStore();
  const toast = useToast();

  const [resetDialogOpen, setResetDialogOpen] = createSignal(false);
  const [pendingLeave, setPendingLeave] = createSignal<BeforeLeaveEventArgs | null>(null);

  const loaded = () => {
    const baseline = store.baseline();
    const draft = store.draft();
    return baseline && draft ? { baseline, draft } : null;
  };

  const busy = () => store.saving() || store.resetting() || store.refreshing();
  const hasConflict = () => store.conflictMessage() !== null;

  onSettled(() => {
    void store.load();
  });

  onSettled(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!store.dirty()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  });

  useBeforeLeave((event) => {
    if (!store.dirty() || event.defaultPrevented) return;
    event.preventDefault();
    setPendingLeave(event);
  });

  async function handleSave(): Promise<void> {
    const result = await store.save();
    if (result.ok) {
      toast.notify({
        variant: 'success',
        title: 'تنظیمات ذخیره شد',
        message: 'آستانه‌های پرتره ذخیره و روی تشخیص‌دهنده اعمال شد.',
      });
    } else if (result.conflict) {
      toast.notify({
        variant: 'warning',
        title: 'تنظیمات در جای دیگری تغییر کرده است',
        message: result.error,
      });
    } else {
      toast.notify({
        variant: 'error',
        title: 'ذخیره تنظیمات ناموفق بود',
        message: result.error,
      });
    }
  }

  async function handleConfirmReset(): Promise<void> {
    const result = await store.resetAll();
    setResetDialogOpen(false);
    if (result.ok) {
      toast.notify({
        variant: 'success',
        title: 'تنظیمات به پیش‌فرض بازنشانی شد',
        message: 'همه آستانه‌های پرتره به پیش‌فرض‌های سرور بازگردانده شدند.',
      });
    } else if (result.conflict) {
      toast.notify({
        variant: 'warning',
        title: 'بازنشانی با تداخل نسخه مواجه شد',
        message: result.error,
      });
    } else {
      toast.notify({
        variant: 'error',
        title: 'بازنشانی تنظیمات ناموفق بود',
        message: result.error,
      });
    }
  }

  async function handleRefresh(): Promise<void> {
    const result = await store.refreshLatest();
    if (result.ok) {
      toast.notify({
        variant: 'info',
        title: 'آخرین تنظیمات بارگذاری شد',
        message: 'ویرایشگر اکنون جدیدترین مقادیر سرور را نمایش می‌دهد.',
      });
    } else {
      toast.notify({
        variant: 'error',
        title: 'بارگذاری تنظیمات ناموفق بود',
        message: result.error,
      });
    }
  }

  function handleDiscard(): void {
    store.discardChanges();
    toast.notify({ variant: 'info', title: 'تغییرات ذخیره‌نشده لغو شد' });
  }

  function confirmLeave(): void {
    const event = pendingLeave();
    setPendingLeave(null);
    event?.retry(true);
  }

  return (
    <>
      <Title>تنظیمات پرتره · دابی</Title>

      <PageHeader
        title="تنظیمات پرتره"
        description="آستانه‌های مورد استفاده تشخیص‌دهنده پرتره وری‌داک را تنظیم کنید. ذخیره تغییرات بلافاصله روی تشخیص‌دهنده در حال اجرا اعمال می‌شود و هر تغییر با کنترل هم‌زمانی نسخه محافظت می‌شود."
      >
        <Button
          variant="ghost"
          size="md"
          disabled={!loaded() || !store.dirty() || busy() || hasConflict()}
          onClick={handleDiscard}
        >
          لغو تغییرات
        </Button>
        <Button
          variant="secondary"
          size="md"
          disabled={!loaded() || busy() || hasConflict()}
          onClick={() => setResetDialogOpen(true)}
        >
          <IconRotateCcw class="icon-flip-rtl h-4 w-4" />
          بازنشانی به پیش‌فرض‌ها
        </Button>
        <Button
          variant="primary"
          size="md"
          loading={store.saving()}
          disabled={!store.canSave()}
          onClick={() => void handleSave()}
        >
          <Show when={!store.saving()}>
            <IconSave class="h-4 w-4" />
          </Show>
          ذخیره تغییرات
        </Button>
      </PageHeader>

      <Show when={store.loading() && !store.baseline()}>
        <Card class="flex items-center gap-3 p-6 text-sm text-muted">
          <Spinner class="h-4 w-4" />
          در حال بارگذاری تنظیمات پرتره…
        </Card>
      </Show>

      <Show when={!store.loading() && store.loadError() && !store.baseline()}>
        <Alert variant="danger" title="بارگذاری تنظیمات پرتره ناموفق بود">
          <p>{store.loadError()}</p>
          <div class="mt-3">
            <Button variant="secondary" size="sm" onClick={() => void store.load()}>
              تلاش دوباره
            </Button>
          </div>
        </Alert>
      </Show>

      <Show when={loaded()}>
        {(data) => (
          <div class="space-y-5">
            <Card class="p-5 sm:p-6">
              <div class="flex flex-wrap items-start gap-x-10 gap-y-4">
                <div>
                  <p class="text-xs font-medium text-muted">نسخه</p>
                  <p class="mt-1 text-lg font-semibold text-fg">
                    نسخه {formatNumber(data().baseline.version, 0)}
                  </p>
                </div>
                <div>
                  <p class="text-xs font-medium text-muted">آخرین به‌روزرسانی</p>
                  <p class="mt-1 text-sm font-medium text-fg">
                    {formatDateTime(data().baseline.updated_at)}
                  </p>
                </div>
                <div>
                  <p class="text-xs font-medium text-muted">وضعیت</p>
                  <div class="mt-1.5 flex flex-wrap items-center gap-2">
                    <Show
                      when={store.dirty()}
                      fallback={<Badge variant="neutral">بدون تغییر ذخیره‌نشده</Badge>}
                    >
                      <Badge variant="warning">تغییرات ذخیره‌نشده</Badge>
                    </Show>
                    <Show when={data().baseline.version === 0}>
                      <Badge variant="neutral">پیش‌فرض‌ها فعال</Badge>
                    </Show>
                    <Show when={store.saving()}>
                      <Badge variant="primary">در حال ذخیره…</Badge>
                    </Show>
                  </div>
                </div>
              </div>
              <Show when={data().baseline.version === 0}>
                <p class="mt-4 text-xs leading-relaxed text-muted">
                  هنوز تنظیمی ذخیره نشده است. در حال حاضر پیش‌فرض‌های سرور فعال هستند؛ ذخیره یا
                  بازنشانی، نسخه بعدی را ایجاد می‌کند.
                </p>
              </Show>
            </Card>

            <Show when={store.conflictMessage()}>
              {(message) => (
                <Alert variant="warning" title="تنظیمات در جای دیگری تغییر کرده است">
                  <p>{message()}</p>
                  <p class="mt-1">
                    تغییرات شما روی صفحه باقی مانده است، اما با نسخه قدیمی ذخیره نخواهد شد. برای
                    ادامه، آخرین تنظیمات را بارگذاری کنید؛ این کار پیش‌نویس محلی شما را با مقادیر
                    فعلی سرور جایگزین می‌کند.
                  </p>
                  <div class="mt-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={store.refreshing()}
                      onClick={() => void handleRefresh()}
                    >
                      <Show when={!store.refreshing()}>
                        <IconRefresh class="icon-flip-rtl h-4 w-4" />
                      </Show>
                      بارگذاری آخرین تنظیمات
                    </Button>
                  </div>
                </Alert>
              )}
            </Show>

            <Show when={store.actionError()}>
              {(message) => (
                <Alert variant="danger" title="عملیات ناموفق بود">
                  <p>{message()}</p>
                  <div class="mt-2">
                    <Button variant="ghost" size="sm" onClick={() => store.dismissActionError()}>
                      بستن
                    </Button>
                  </div>
                </Alert>
              )}
            </Show>

            <Show when={store.formError()}>
              {(message) => (
                <Alert variant="danger" title="تنظیمات نامعتبر">
                  {message()}
                </Alert>
              )}
            </Show>

            <div class="space-y-3">
              <For each={thresholdFields}>
                {(field) => (
                  <ThresholdField
                    definition={field}
                    value={data().draft[field.key]}
                    defaultValue={data().baseline.defaults[field.key]}
                    error={store.fieldErrors()[field.key]}
                    disabled={busy()}
                    onChange={(value) => store.updateField(field.key, value)}
                    onReset={() => store.resetField(field.key)}
                  />
                )}
              </For>
            </div>
          </div>
        )}
      </Show>

      <ConfirmDialog
        open={resetDialogOpen()}
        title="بازنشانی تنظیمات پرتره به پیش‌فرض‌ها؟"
        confirmLabel="بازنشانی به پیش‌فرض‌ها"
        cancelLabel="انصراف"
        variant="danger"
        busy={store.resetting()}
        onConfirm={() => void handleConfirmReset()}
        onCancel={() => {
          if (!store.resetting()) setResetDialogOpen(false);
        }}
      >
        <p>
          این عملیات نقطه پایانی بازنشانی سرور را فراخوانی می‌کند و هر هشت آستانه پرتره را به
          پیش‌فرض‌های تعیین‌شده در سرور بازمی‌گرداند. مقادیر بازگردانده‌شده بلافاصله روی
          تشخیص‌دهنده اعمال می‌شوند.
        </p>
        <p class="mt-2 text-muted">
          تغییرات ذخیره‌نشده این صفحه جایگزین می‌شوند. این عملیات قابل بازگشت نیست.
        </p>
      </ConfirmDialog>

      <ConfirmDialog
        open={pendingLeave() !== null}
        title="خروج با تغییرات ذخیره‌نشده؟"
        confirmLabel="خروج از صفحه"
        cancelLabel="ماندن در صفحه"
        variant="danger"
        onConfirm={confirmLeave}
        onCancel={() => setPendingLeave(null)}
      >
        <p>
          تغییرات ذخیره‌نشده‌ای در تنظیمات پرتره دارید. خروج از این صفحه باعث از بین رفتن آن‌ها
          می‌شود.
        </p>
      </ConfirmDialog>
    </>
  );
}
