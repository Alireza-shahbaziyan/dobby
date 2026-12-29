import { Title } from '@solidjs/meta';
import { For, Show, createMemo, createSignal, onSettled } from 'solid-js';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FileDropzone } from '../components/ui/FileDropzone';
import { PageHeader } from '../components/ui/PageHeader';
import { SelectedImages } from '../components/ui/SelectedImages';
import { TextField } from '../components/ui/TextField';
import { IconShield } from '../components/ui/icons';
import { VerificationResultCard } from '../features/verification/components/VerificationResultCard';
import { verificationService } from '../features/verification/verification.service';
import {
  buildReferencePayload,
  emptyReferenceForm,
  referenceFieldDefinitions,
  type ReferenceFieldErrors,
  type ReferenceFieldKey,
  type ReferenceFormValues,
  type VerifyResponse,
} from '../features/verification/verification.types';
import { getErrorMessage } from '../lib/api/api-error';
import { MAX_VERIFY_IMAGES, createImageSelection } from '../lib/utils/files';
import { formatNumber } from '../lib/utils/format';

export default function DocumentVerification() {
  const selection = createImageSelection({
    maxFiles: MAX_VERIFY_IMAGES,
    multiple: true,
  });

  const [values, setValues] = createSignal<ReferenceFormValues>(emptyReferenceForm());
  const [attempted, setAttempted] = createSignal(false);
  const [submitting, setSubmitting] = createSignal(false);
  const [result, setResult] = createSignal<VerifyResponse | null>(null);
  const [requestError, setRequestError] = createSignal<string | null>(null);

  let active = true;
  onSettled(() => () => {
    active = false;
    selection.dispose();
  });

  const referenceCheck = createMemo(() => buildReferencePayload(values()));

  const fieldErrors = createMemo<ReferenceFieldErrors>(() => {
    if (!attempted()) return {};
    const check = referenceCheck();
    return check.ok ? {} : check.fieldErrors;
  });

  const referenceFormError = createMemo(() => {
    if (!attempted()) return undefined;
    const check = referenceCheck();
    return check.ok ? undefined : check.formError;
  });

  const imageError = () =>
    attempted() && selection.items().length === 0
      ? 'حداقل یک تصویر مدرک انتخاب کنید.'
      : undefined;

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

  function updateField(key: ReferenceFieldKey, value: string): void {
    setValues((current) => ({ ...current, [key]: value }));
    setRequestError(null);
  }

  function handleClear(): void {
    selection.clear();
    setValues(emptyReferenceForm());
    setAttempted(false);
    setResult(null);
    setRequestError(null);
  }

  async function handleSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    setAttempted(true);

    const images = selection.items();
    const check = referenceCheck();
    if (images.length === 0 || !check.ok || submitting()) return;

    setSubmitting(true);
    setRequestError(null);
    setResult(null);
    try {
      const response = await verificationService.verify({
        images: images.map((item) => item.file),
        reference: check.reference,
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
      <Title>اعتبارسنجی مدارک · دابی</Title>
      <PageHeader
        title="اعتبارسنجی مدارک"
        description="تصاویر مدارک را همراه با اطلاعات مرجع مورد اعتماد ارسال کنید. درخواست توسط سرور اعتبارسنجی می‌شود و تصمیم هر سند و مقایسه فیلدها بازگردانده می‌شود."
      />

      <Alert variant="info" class="mb-5" title="محدودیت فعلی سرور">
        خط پردازش اعتبارسنجی در حال حاضر یک نمونه آزمایشی (<bdi dir="ltr">stub</bdi>) است. سرویس
        ابتدا بارگذاری و اطلاعات مرجع را اعتبارسنجی می‌کند و سپس همیشه با تصمیم{' '}
        <code class="font-mono text-xs" dir="ltr">
          uncertain
        </code>
        ، نوع سند{' '}
        <code class="font-mono text-xs" dir="ltr">
          unknown
        </code>{' '}
        و بدون نتیجه فیلد پاسخ می‌دهد. این رفتار مورد انتظار است و خطای برنامه یا درخواست نیست؛
        ساختار پاسخ برای نتایج واقعی <bdi dir="ltr">OCR</bdi> و تطبیق آماده است.
      </Alert>

      <form class="space-y-5" onSubmit={(event) => void handleSubmit(event)} novalidate>
        <Card class="p-5 sm:p-6">
          <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 class="text-base font-semibold text-fg">تصاویر مدارک</h2>
              <p class="mt-1 text-sm leading-relaxed text-muted">
                یک تا پنج تصویر JPEG یا PNG از مدارک، هر کدام حداکثر ۱۰ مگابایت. نتایج به ترتیب
                بارگذاری برگردانده می‌شوند.
              </p>
            </div>
            <Badge variant="neutral">
              {formatNumber(selection.items().length, 0)} از {formatNumber(MAX_VERIFY_IMAGES, 0)}{' '}
              انتخاب شده
            </Badge>
          </div>

          <FileDropzone
            id="verify-images"
            label="تصاویر مدارک را انتخاب کنید یا اینجا رها کنید"
            description="JPEG یا PNG · حداکثر ۱۰ مگابایت برای هر فایل · حداکثر ۵ فایل"
            multiple
            disabled={submitting()}
            onFiles={handleFiles}
          />

          <Show when={selection.errors().length > 0}>
            <Alert variant="danger" class="mt-4" title="برخی فایل‌ها افزوده نشدند">
              <ul class="list-inside list-disc space-y-1">
                <For each={selection.errors()}>{(message) => <li>{message}</li>}</For>
              </ul>
            </Alert>
          </Show>

          <Show when={imageError()}>
            {(message) => (
              <p class="mt-3 text-xs font-medium text-danger" role="alert">
                {message()}
              </p>
            )}
          </Show>

          <Show when={selection.items().length > 0}>
            <div class="mt-4">
              <SelectedImages
                items={selection.items()}
                columns={3}
                disabled={submitting()}
                onRemove={handleRemove}
              />
            </div>
          </Show>
        </Card>

        <Card class="p-5 sm:p-6">
          <div class="mb-4">
            <h2 class="text-base font-semibold text-fg">اطلاعات مرجع</h2>
            <p class="mt-1 text-sm leading-relaxed text-muted">
              حداقل یکی از فیلدهای مورد اعتماد هویت را وارد کنید. فیلدهای خالی از رشته JSON ارسالی
              به سرویس حذف می‌شوند.
            </p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <For each={referenceFieldDefinitions}>
              {(field) => (
                <TextField
                  id={`reference-${field.key}`}
                  name={field.key}
                  label={field.label}
                  value={values()[field.key]}
                  placeholder={field.placeholder}
                  hint={field.hint}
                  error={fieldErrors()[field.key]}
                  inputmode={field.inputmode}
                  maxlength={field.maxlength}
                  autocomplete={field.autocomplete}
                  dir={field.inputDir}
                  inputClass={field.inputDir ? 'text-end' : undefined}
                  disabled={submitting()}
                  onInput={(value) => updateField(field.key, value)}
                />
              )}
            </For>
          </div>

          <Show when={referenceFormError()}>
            {(message) => (
              <Alert variant="danger" class="mt-4" title="اطلاعات مرجع نامعتبر است">
                {message()}
              </Alert>
            )}
          </Show>
        </Card>

        <Show when={requestError()}>
          {(message) => (
            <Alert variant="danger" title="درخواست اعتبارسنجی ناموفق بود">
              {message()}
            </Alert>
          )}
        </Show>

        <div class="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" loading={submitting()}>
            <Show when={!submitting()}>
              <IconShield class="h-4 w-4" />
            </Show>
            اعتبارسنجی مدارک
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={submitting()}
            onClick={handleClear}
          >
            پاک کردن فرم
          </Button>
        </div>
      </form>

      <Show when={result()}>
        {(response) => (
          <div class="mt-6">
            <VerificationResultCard result={response()} />
          </div>
        )}
      </Show>
    </>
  );
}
