import { Title } from '@solidjs/meta';
import { For, Show, createMemo, createSignal, onSettled } from 'solid-js';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FileDropzone } from '../components/ui/FileDropzone';
import { PageHeader } from '../components/ui/PageHeader';
import { SelectedImages } from '../components/ui/SelectedImages';
import { IconEye } from '../components/ui/icons';
import { PortraitResult } from '../features/portrait/components/PortraitResult';
import {
  buildThresholdOverrides,
  thresholdFields,
  type ThresholdFieldErrors,
  type ThresholdKey,
} from '../features/portrait/portrait.schema';
import { portraitService } from '../features/portrait/portrait.service';
import type { PortraitResponse } from '../features/portrait/portrait.types';
import { getErrorMessage } from '../lib/api/api-error';
import { createImageSelection } from '../lib/utils/files';
import { formatNumber } from '../lib/utils/format';

function initialOverrideValues(): Record<ThresholdKey, string> {
  const values = {} as Record<ThresholdKey, string>;
  for (const field of thresholdFields) {
    values[field.key] = formatNumber(field.documentedDefault, field.displayDecimals);
  }
  return values;
}

export default function PortraitPreview() {
  const selection = createImageSelection({ maxFiles: 1, multiple: false });

  const [overrideEnabled, setOverrideEnabled] = createSignal<
    Partial<Record<ThresholdKey, boolean>>
  >({});
  const [overrideValues, setOverrideValues] = createSignal<Record<ThresholdKey, string>>(
    initialOverrideValues(),
  );

  const [submitting, setSubmitting] = createSignal(false);
  const [result, setResult] = createSignal<PortraitResponse | null>(null);
  const [requestError, setRequestError] = createSignal<string | null>(null);

  let active = true;
  onSettled(() => () => {
    active = false;
    selection.dispose();
  });

  const overrideInput = createMemo(() => {
    const flags = overrideEnabled();
    const values = overrideValues();
    const payload: Partial<Record<ThresholdKey, string>> = {};
    for (const field of thresholdFields) {
      if (flags[field.key]) payload[field.key] = values[field.key];
    }
    return payload;
  });

  const overrideValidation = createMemo(() => buildThresholdOverrides(overrideInput()));

  const overrideErrors = createMemo<ThresholdFieldErrors>(() => {
    const validation = overrideValidation();
    return validation.ok ? {} : validation.fieldErrors;
  });

  const overrideFormError = createMemo(() => {
    const validation = overrideValidation();
    return validation.ok ? undefined : validation.formError;
  });

  const enabledCount = createMemo(
    () => thresholdFields.filter((field) => overrideEnabled()[field.key]).length,
  );

  function handleFiles(files: File[]): void {
    setResult(null);
    setRequestError(null);
    selection.addFiles(files);
  }

  function handleRemove(id: string): void {
    selection.remove(id);
    setResult(null);
    setRequestError(null);
  }

  function setOverrideValue(key: ThresholdKey, value: string): void {
    setOverrideValues((current) => ({ ...current, [key]: value }));
  }

  async function handlePreview(): Promise<void> {
    const selected = selection.items()[0];
    const validation = overrideValidation();
    if (!selected || !validation.ok) return;

    setSubmitting(true);
    setRequestError(null);
    setResult(null);
    try {
      const thresholds =
        Object.keys(validation.data).length > 0 ? validation.data : undefined;
      const response = await portraitService.previewPortrait({
        image: selected.file,
        ...(thresholds ? { thresholds } : {}),
      });
      if (active) setResult(response);
    } catch (error) {
      if (active) setRequestError(getErrorMessage(error));
    } finally {
      if (active) setSubmitting(false);
    }
  }

  return (
    <>
      <Title>پیش‌نمایش پرتره · دابی</Title>
      <PageHeader
        title="پیش‌نمایش پرتره"
        description="تصویر آزمایشی را با آستانه‌های فعال فعلی و در صورت نیاز همراه با بازنویسی‌های موقت ارزیابی کنید. هیچ تغییری ذخیره یا روی تشخیص‌دهنده اعمال نمی‌شود."
      />

      <Alert variant="info" class="mb-5">
        پیش‌نمایش، درخواست <bdi dir="ltr" class="font-mono text-xs">POST /v1/admin/portrait/preview</bdi>{' '}
        را همراه با تصویر و در صورت وجود، رشته JSON بازنویسی آستانه‌ها ارسال می‌کند. این عملیات هرگز
        تنظیمات ذخیره‌شده را تغییر نمی‌دهد.
      </Alert>

      <form
        class="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void handlePreview();
        }}
        novalidate
      >
        <Card class="p-5 sm:p-6">
          <div class="mb-4">
            <h2 class="text-base font-semibold text-fg">تصویر آزمایشی</h2>
            <p class="mt-1 text-sm leading-relaxed text-muted">
              یک تصویر JPEG یا PNG با حجم حداکثر ۱۰ مگابایت بارگذاری کنید.
            </p>
          </div>

          <FileDropzone
            id="preview-image"
            label="تصویر پرتره را انتخاب کنید یا اینجا رها کنید"
            description="JPEG یا PNG · حداکثر ۱۰ مگابایت · یک تصویر"
            disabled={submitting()}
            onFiles={handleFiles}
          />

          <Show when={selection.errors().length > 0}>
            <Alert variant="danger" class="mt-4" title="تصویر افزوده نشد">
              <ul class="list-inside list-disc space-y-1">
                <For each={selection.errors()}>{(message) => <li>{message}</li>}</For>
              </ul>
            </Alert>
          </Show>

          <Show when={selection.items().length > 0}>
            <div class="mt-4">
              <SelectedImages
                items={selection.items()}
                columns={1}
                disabled={submitting()}
                onRemove={handleRemove}
              />
            </div>
          </Show>
        </Card>

        <details class="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <summary class="cursor-pointer select-none text-base font-semibold text-fg">
            بازنویسی موقت آستانه‌ها{' '}
            <span class="text-sm font-normal text-muted">
              (اختیاری{enabledCount() > 0 ? ` · ${formatNumber(enabledCount(), 0)} فعال` : ''})
            </span>
          </summary>
          <p class="mt-2 text-sm leading-relaxed text-muted">
            هر پارامتری را برای آزمودن مقدار جایگزین در همین درخواست فعال کنید. پارامترهای غیرفعال،
            آستانه‌های فعال فعلی سرور را حفظ می‌کنند. بازنویسی‌ها به‌صورت رشته JSON ارسال می‌شوند و
            هرگز ذخیره نمی‌شوند.
          </p>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <For each={thresholdFields}>
              {(field) => (
                <div class="rounded-xl border border-border bg-surface-elevated p-3.5">
                  <label class="flex items-start gap-2.5 text-sm font-medium text-fg">
                    <input
                      type="checkbox"
                      class="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-primary"
                      checked={Boolean(overrideEnabled()[field.key])}
                      disabled={submitting()}
                      onChange={(event) =>
                        setOverrideEnabled((current) => ({
                          ...current,
                          [field.key]: event.currentTarget.checked,
                        }))
                      }
                    />
                    <span>{field.label}</span>
                  </label>

                  <div class="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <input
                      type="text"
                      inputmode="decimal"
                      dir="ltr"
                      class={[
                        'w-full rounded-lg border bg-surface px-3 py-2 text-center text-sm font-medium tabular-nums text-fg transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50',
                        overrideErrors()[field.key]
                          ? 'border-danger focus:border-danger focus:ring-danger/30'
                          : 'border-border-strong focus:border-primary focus:ring-ring/30',
                      ]}
                      aria-label={`مقدار بازنویسی ${field.label}`}
                      value={overrideValues()[field.key]}
                      disabled={!overrideEnabled()[field.key] || submitting()}
                      onInput={(event) => setOverrideValue(field.key, event.currentTarget.value)}
                    />
                    <span class="text-xs leading-relaxed text-muted sm:max-w-[11rem] sm:text-end">
                      {field.allowedText.replace('بازه مجاز: ', '')}
                      <span class="mt-0.5 block">
                        پیش‌فرض {formatNumber(field.documentedDefault, field.displayDecimals)}
                      </span>
                    </span>
                  </div>

                  <Show when={overrideErrors()[field.key]}>
                    {(message) => (
                      <p class="mt-2 text-xs font-medium text-danger" role="alert">
                        {message()}
                      </p>
                    )}
                  </Show>
                </div>
              )}
            </For>
          </div>

          <Show when={overrideFormError()}>
            {(message) => (
              <Alert variant="danger" class="mt-4">
                {message()}
              </Alert>
            )}
          </Show>
        </details>

        <Show when={requestError()}>
          {(message) => (
            <Alert variant="danger" title="پیش‌نمایش ناموفق بود">
              {message()}
            </Alert>
          )}
        </Show>

        <div class="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            size="lg"
            loading={submitting()}
            disabled={selection.items().length === 0 || !overrideValidation().ok}
          >
            <Show when={!submitting()}>
              <IconEye class="h-4 w-4" />
            </Show>
            ارزیابی پرتره
          </Button>
          <p class="text-xs leading-relaxed text-muted">
            هیچ تغییری ذخیره نمی‌شود. برای اعمال تنظیمات از صفحه «تنظیمات پرتره» استفاده کنید.
          </p>
        </div>
      </form>

      <Show when={result()}>
        {(response) => (
          <div class="mt-6">
            <PortraitResult result={response()} />
          </div>
        )}
      </Show>
    </>
  );
}
