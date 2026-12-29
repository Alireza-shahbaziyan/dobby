import { Show, createUniqueId } from 'solid-js';
import { Button } from '../../../components/ui/Button';
import { IconRotateCcw } from '../../../components/ui/icons';
import { formatNumber, formatPercent, parseLocalizedNumber } from '../../../lib/utils/format';
import type { ThresholdFieldDefinition } from '../portrait.schema';

export interface ThresholdFieldProps {
  definition: ThresholdFieldDefinition;
  value: number;
  defaultValue: number;
  error?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
  onReset: () => void;
}

export function ThresholdField(props: ThresholdFieldProps) {
  const errorId = createUniqueId();
  const inputId = () => `threshold-${props.definition.key}`;

  const formattedValue = () =>
    formatNumber(props.value, Math.max(props.definition.displayDecimals, 3));
  const formattedDefault = () =>
    formatNumber(props.defaultValue, Math.max(props.definition.displayDecimals, 3));
  const sliderMax = () => Math.max(props.definition.sliderMax, props.value);

  const readout = () => {
    if (props.definition.unit === 'multiplier') {
      return `${formatNumber(props.value, props.definition.displayDecimals)} برابر`;
    }
    return `${formatNumber(props.value, props.definition.displayDecimals)} (${formatPercent(props.value, 1)})`;
  };

  return (
    <div class="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0 max-w-2xl">
          <label for={inputId()} class="text-sm font-semibold text-fg">
            {props.definition.label}
          </label>
          <p class="mt-1 text-xs leading-relaxed text-muted">{props.definition.description}</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="rounded-lg bg-primary-soft px-2.5 py-1 font-medium text-primary">
            {readout()}
          </span>
          <Button
            variant="ghost"
            size="sm"
            class="h-8 w-8 px-0"
            aria-label={`بازنشانی ${props.definition.label} به پیش‌فرض (${formattedDefault()})`}
            title={`بازنشانی به پیش‌فرض (${formattedDefault()})`}
            disabled={props.disabled || props.value === props.defaultValue}
            onClick={() => props.onReset()}
          >
            <IconRotateCcw class="icon-flip-rtl h-4 w-4" />
          </Button>
        </div>
      </div>

      <div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_8.5rem] sm:items-center">
        <div>
          <input
            type="range"
            class="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-primary disabled:cursor-not-allowed disabled:opacity-60"
            min={props.definition.sliderMin}
            max={sliderMax()}
            step={props.definition.step}
            value={props.value}
            disabled={props.disabled}
            aria-label={`لغزنده ${props.definition.label}`}
            aria-describedby={props.error ? errorId : undefined}
            onInput={(event) => {
              const next = event.currentTarget.valueAsNumber;
              if (Number.isFinite(next)) props.onChange(next);
            }}
          />
        </div>
        <div>
          <label for={inputId()} class="sr-only">
            {props.definition.label} – مقدار
          </label>
          <input
            id={inputId()}
            type="text"
            inputmode="decimal"
            dir="ltr"
            class={[
              'w-full rounded-lg border bg-surface px-3 py-2 text-center text-sm font-medium tabular-nums text-fg transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
              props.error
                ? 'border-danger focus:border-danger focus:ring-danger/30'
                : 'border-border-strong focus:border-primary focus:ring-ring/30',
            ]}
            value={formattedValue()}
            disabled={props.disabled}
            aria-invalid={props.error ? 'true' : undefined}
            aria-describedby={props.error ? errorId : undefined}
            onInput={(event) => {
              const raw = event.currentTarget.value;
              const trimmed = raw.trim();
              if (trimmed === '' || /[.٫]$/.test(trimmed)) return;
              const next = parseLocalizedNumber(raw);
              if (!Number.isNaN(next)) props.onChange(next);
            }}
            onBlur={(event) => {
              const next = parseLocalizedNumber(event.currentTarget.value);
              if (Number.isNaN(next)) {
                event.currentTarget.value = formattedValue();
              } else {
                event.currentTarget.value = formatNumber(
                  next,
                  Math.max(props.definition.displayDecimals, 3),
                );
              }
            }}
          />
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{props.definition.allowedText}</span>
        <span>
          پیش‌فرض سرور:{' '}
          <span class="font-medium text-fg">{formattedDefault()}</span>
        </span>
      </div>

      <Show when={props.error}>
        {(message) => (
          <p id={errorId} class="mt-2 text-xs font-medium text-danger" role="alert">
            {message()}
          </p>
        )}
      </Show>
    </div>
  );
}
