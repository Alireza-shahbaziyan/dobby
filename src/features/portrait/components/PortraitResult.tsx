import { For, Show } from 'solid-js';
import { Badge } from '../../../components/ui/Badge';
import { IconAlertTriangle, IconCheckCircle } from '../../../components/ui/icons';
import { formatPercent } from '../../../lib/utils/format';
import { PORTRAIT_REASON_INFO, type PortraitResponse } from '../portrait.types';

export interface PortraitResultProps {
  result: PortraitResponse;
}

export function PortraitResult(props: PortraitResultProps) {
  const confidence = () => props.result.confidence;
  const reasons = () => props.result.reasons ?? [];

  return (
    <section
      class="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
      aria-label="نتیجه بررسی پرتره"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-fg">نتیجه بررسی پرتره</h2>
          <p class="mt-1 text-sm text-muted">
            {props.result.has_portrait
              ? 'این تصویر تمام الزامات فعال پرتره را برآورده می‌کند.'
              : 'این تصویر تمام الزامات فعال پرتره را برآورده نمی‌کند.'}
          </p>
        </div>
        <Badge variant={props.result.has_portrait ? 'success' : 'danger'} class="text-sm">
          {props.result.has_portrait ? (
            <IconCheckCircle class="h-4 w-4" />
          ) : (
            <IconAlertTriangle class="h-4 w-4" />
          )}
          {props.result.has_portrait ? 'پرتره پذیرفته شد' : 'پذیرفته نشد'}
        </Badge>
      </div>

      <div class="mt-5 rounded-xl border border-border bg-surface-elevated p-4">
        <div class="flex items-center justify-between gap-4">
          <span class="text-sm font-medium text-fg">اطمینان تشخیص چهره</span>
          <span class="text-sm font-semibold text-fg">
            <Show when={confidence() !== null && confidence() !== undefined} fallback="در دسترس نیست">
              {formatPercent(confidence() as number, 1)}
            </Show>
          </span>
        </div>
        <Show
          when={confidence() !== null && confidence() !== undefined}
          fallback={
            <p class="mt-1.5 text-xs text-muted">
              هیچ چهره واحدی انتخاب نشد، بنابراین میزان اطمینان تشخیص گزارش نمی‌شود.
            </p>
          }
        >
          <div
            class="mt-2.5 h-2 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label="اطمینان تشخیص چهره"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round((confidence() as number) * 100)}
          >
            <div
              class={[
                'h-full rounded-full transition-[width]',
                props.result.has_portrait ? 'bg-success' : 'bg-warning',
              ]}
              style={{ width: `${Math.max(0, Math.min(100, (confidence() as number) * 100))}%` }}
            />
          </div>
        </Show>
      </div>

      <Show when={!props.result.has_portrait}>
        <div class="mt-5">
          <h3 class="text-sm font-semibold text-fg">دلایل رد</h3>
          <Show
            when={reasons().length > 0}
            fallback={
              <p class="mt-2 text-sm text-muted">
                سرویس دلیل مشخصی برنگرداند. تصویر دیگری را امتحان کنید.
              </p>
            }
          >
            <ul class="mt-3 space-y-2.5">
              <For each={reasons()}>
                {(reason) => {
                  const info = PORTRAIT_REASON_INFO[reason];
                  return (
                    <li class="flex items-start gap-3 rounded-xl border border-border bg-danger-soft p-3">
                      <IconAlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                      <div class="min-w-0">
                        <p class="text-sm font-medium text-fg">{info.label}</p>
                        <p class="mt-0.5 text-xs leading-relaxed text-muted">{info.description}</p>
                        <code
                          class="mt-1 inline-block font-mono text-[11px] text-muted"
                          dir="ltr"
                        >
                          {reason}
                        </code>
                      </div>
                    </li>
                  );
                }}
              </For>
            </ul>
          </Show>
        </div>
      </Show>
    </section>
  );
}
