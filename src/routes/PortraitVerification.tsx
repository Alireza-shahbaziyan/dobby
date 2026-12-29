import { Title } from '@solidjs/meta';
import { For, Show, createSignal, onSettled } from 'solid-js';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FileDropzone } from '../components/ui/FileDropzone';
import { PageHeader } from '../components/ui/PageHeader';
import { SelectedImages } from '../components/ui/SelectedImages';
import { IconScanFace } from '../components/ui/icons';
import { PortraitResult } from '../features/portrait/components/PortraitResult';
import { portraitService } from '../features/portrait/portrait.service';
import type { PortraitResponse } from '../features/portrait/portrait.types';
import { getErrorMessage } from '../lib/api/api-error';
import { createImageSelection } from '../lib/utils/files';
import { ROUTES } from '../lib/routes';

export default function PortraitVerification() {
  const selection = createImageSelection({ maxFiles: 1, multiple: false });

  const [submitting, setSubmitting] = createSignal(false);
  const [result, setResult] = createSignal<PortraitResponse | null>(null);
  const [requestError, setRequestError] = createSignal<string | null>(null);

  let active = true;
  onSettled(() => () => {
    active = false;
    selection.dispose();
  });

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

  function handleClear(): void {
    selection.clear();
    setResult(null);
    setRequestError(null);
  }

  async function handleSubmit(): Promise<void> {
    const selected = selection.items()[0];
    if (!selected || submitting()) return;

    setSubmitting(true);
    setRequestError(null);
    setResult(null);
    try {
      const response = await portraitService.checkPortrait(selected.file);
      if (active) setResult(response);
    } catch (error) {
      if (active) setRequestError(getErrorMessage(error));
    } finally {
      if (active) setSubmitting(false);
    }
  }

  return (
    <>
      <Title>بررسی پرتره · دابی</Title>
      <PageHeader
        title="بررسی پرتره"
        description="بررسی کنید که آیا یک تصویر به‌عنوان پرتره شخصی تک‌نفره با آستانه‌های ذخیره‌شده فعلی قابل قبول است."
      />

      <Alert variant="info" class="mb-5">
        این صفحه درخواست <bdi dir="ltr" class="font-mono text-xs">POST /v1/portrait</bdi> را ارسال
        می‌کند و پیکربندی فعال را اعمال می‌نماید. برای آزمودن مقادیر ذخیره‌نشده بدون ذخیره آن‌ها، از{' '}
        <a
          href={ROUTES.portraitPreview}
          class="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
        >
          پیش‌نمایش پرتره
        </a>{' '}
        استفاده کنید.
      </Alert>

      <Card class="p-5 sm:p-6">
        <div class="mb-4">
          <h2 class="text-base font-semibold text-fg">بارگذاری پرتره</h2>
          <p class="mt-1 text-sm leading-relaxed text-muted">
            JPEG یا PNG با حجم حداکثر ۱۰ مگابایت. هر ابعاد تصویری پذیرفته می‌شود؛ تصاویر بسیار بزرگ
            برای تشخیص در سرور کوچک می‌شوند.
          </p>
        </div>

        <FileDropzone
          id="portrait-check-image"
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

        <Show when={requestError()}>
          {(message) => (
            <Alert variant="danger" class="mt-4" title="بررسی پرتره ناموفق بود">
              {message()}
            </Alert>
          )}
        </Show>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            loading={submitting()}
            disabled={selection.items().length === 0 || submitting()}
            onClick={() => void handleSubmit()}
          >
            <Show when={!submitting()}>
              <IconScanFace class="h-4 w-4" />
            </Show>
            بررسی پرتره
          </Button>
          <Button
            variant="secondary"
            size="lg"
            disabled={
              submitting() ||
              (selection.items().length === 0 &&
                result() === null &&
                requestError() === null &&
                selection.errors().length === 0)
            }
            onClick={handleClear}
          >
            تصویر دیگر
          </Button>
        </div>
      </Card>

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
