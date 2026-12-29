import { For, Show } from 'solid-js';
import { Badge } from '../../../components/ui/Badge';
import { IconFileText } from '../../../components/ui/icons';
import {
  documentTypeLabel,
  formatNumber,
  formatPercent,
  referenceFieldLabel,
} from '../../../lib/utils/format';
import {
  DECISION_INFO,
  FIELD_STATUS_INFO,
  type DocumentResult,
  type VerifyResponse,
} from '../verification.types';

export interface VerificationResultCardProps {
  result: VerifyResponse;
}

export function VerificationResultCard(props: VerificationResultCardProps) {
  const decision = () => DECISION_INFO[props.result.decision];

  return (
    <section class="space-y-4" aria-label="نتیجه اعتبارسنجی مدارک">
      <div class="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 class="text-base font-semibold text-fg">نتیجه اعتبارسنجی</h2>
            <p class="mt-1 text-sm text-muted">
              شناسه درخواست:{' '}
              <bdi dir="ltr" class="font-mono text-xs text-fg">
                {props.result.request_id}
              </bdi>
            </p>
          </div>
          <Badge variant={decision().badge} class="px-3 py-1.5 text-sm">
            {decision().label}
          </Badge>
        </div>

        <Show
          when={
            props.result.decision === 'uncertain' &&
            props.result.documents.every(
              (document) =>
                document.document_type === 'unknown' &&
                (document.fields ?? []).length === 0 &&
                document.type_confidence == null,
            )
          }
        >
          <p class="mt-4 rounded-xl border border-border bg-warning-soft p-3 text-xs leading-relaxed text-fg">
            این پاسخ با وضعیت فعلی سرور آزمایشی مطابقت دارد: درخواست اعتبارسنجی شد، اما OCR و
            تطبیق هنوز پیاده‌سازی نشده‌اند؛ بنابراین نتیجه همیشه <strong>غیرقطعی</strong> است.
          </p>
        </Show>
      </div>

      <For each={props.result.documents}>
        {(document, index) => (
          <DocumentResultCard document={document} index={index() + 1} />
        )}
      </For>
    </section>
  );
}

function DocumentResultCard(props: { document: DocumentResult; index: number }) {
  const decision = () => DECISION_INFO[props.document.decision];
  const fields = () => props.document.fields ?? [];
  const typeConfidence = () => props.document.type_confidence;
  const typeLabel = () => documentTypeLabel(props.document.document_type);

  return (
    <article class="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex min-w-0 items-start gap-3">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <IconFileText class="h-4 w-4" />
          </span>
          <div class="min-w-0">
            <p class="text-xs font-medium text-muted">
              سند {formatNumber(props.index, 0)}
            </p>
            <h3
              class="truncate text-sm font-semibold text-fg"
              title={props.document.filename ?? undefined}
            >
              {props.document.filename ? (
                <bdi>{props.document.filename}</bdi>
              ) : (
                'بارگذاری بدون نام'
              )}
            </h3>
          </div>
        </div>
        <Badge variant={decision().badge}>{decision().label}</Badge>
      </div>

      <dl class="mt-4 grid gap-3 sm:grid-cols-2">
        <div class="rounded-xl border border-border bg-surface-elevated p-3">
          <dt class="text-xs text-muted">نوع سند</dt>
          <dd class="mt-1 text-sm font-medium text-fg">
            <bdi>{typeLabel()}</bdi>
            <Show when={typeLabel() !== props.document.document_type}>
              <bdi dir="ltr" class="ms-2 font-mono text-[11px] font-normal text-muted">
                {props.document.document_type}
              </bdi>
            </Show>
          </dd>
        </div>
        <div class="rounded-xl border border-border bg-surface-elevated p-3">
          <dt class="text-xs text-muted">اطمینان نوع سند</dt>
          <dd class="mt-1 text-sm font-medium text-fg">
            <Show
              when={typeConfidence() !== null && typeConfidence() !== undefined}
              fallback="در دسترس نیست"
            >
              {formatPercent(typeConfidence() as number, 1)}
            </Show>
          </dd>
        </div>
      </dl>

      <div class="mt-4">
        <h4 class="text-xs font-semibold text-muted">نتایج فیلدها</h4>
        <Show
          when={fields().length > 0}
          fallback={
            <p class="mt-2 rounded-xl border border-dashed border-border p-3 text-sm leading-relaxed text-muted">
              نتیجه‌ای برای مقایسه فیلدهای این سند برگردانده نشد.
            </p>
          }
        >
          <ul class="mt-2 divide-y divide-border rounded-xl border border-border">
            <For each={fields()}>
              {(field) => {
                const status = FIELD_STATUS_INFO[field.status];
                return (
                  <li class="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div class="min-w-0">
                      <p class="text-sm font-medium text-fg">
                        <bdi>{referenceFieldLabel(field.name)}</bdi>
                      </p>
                      <p class="mt-0.5 text-xs text-muted">
                        مقدار استخراج‌شده:{' '}
                        <bdi class="font-medium text-fg">{field.extracted_value ?? '—'}</bdi>
                        <Show when={field.confidence !== null && field.confidence !== undefined}>
                          {' · '}اطمینان {formatPercent(field.confidence as number, 1)}
                        </Show>
                      </p>
                    </div>
                    <Badge variant={status.badge}>{status.label}</Badge>
                  </li>
                );
              }}
            </For>
          </ul>
        </Show>
      </div>
    </article>
  );
}
