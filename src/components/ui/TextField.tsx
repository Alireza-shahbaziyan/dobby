import { Show, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface TextFieldProps {
  id?: string;
  label: string;
  value: string;
  onInput: (value: string) => void;
  onBlur?: () => void;
  type?: 'text' | 'password' | 'number' | 'search';
  name?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  autocomplete?: string;
  inputmode?: 'text' | 'numeric' | 'decimal' | 'email' | 'search' | 'url' | 'none';
  dir?: 'rtl' | 'ltr' | 'auto';
  min?: number | string;
  max?: number | string;
  step?: number | string;
  maxlength?: number;
  minlength?: number;
  autofocus?: boolean;
  suffix?: JSX.Element;
  wrapperClass?: string;
  inputClass?: string;
}

export function TextField(props: TextFieldProps) {
  const generatedId = createUniqueId();
  const id = () => props.id ?? generatedId;
  const errorId = () => `${id()}-error`;
  const hintId = () => `${id()}-hint`;
  const describedBy = () => {
    const ids: string[] = [];
    if (props.error) ids.push(errorId());
    if (props.hint) ids.push(hintId());
    return ids.length > 0 ? ids.join(' ') : undefined;
  };

  return (
    <div class={['space-y-1.5', props.wrapperClass]}>
      <label for={id()} class="block text-sm font-medium text-fg">
        {props.label}
        <Show when={props.required}>
          <span class="ms-1 text-danger" aria-hidden="true">
            *
          </span>
        </Show>
      </label>

      <div class="relative">
        <input
          id={id()}
          name={props.name}
          type={props.type ?? 'text'}
          value={props.value}
          placeholder={props.placeholder}
          disabled={props.disabled}
          autocomplete={props.autocomplete}
          inputmode={props.inputmode}
          dir={props.dir}
          min={props.min}
          max={props.max}
          step={props.step}
          maxlength={props.maxlength}
          minlength={props.minlength}
          autofocus={props.autofocus}
          aria-invalid={props.error ? 'true' : undefined}
          aria-required={props.required ? 'true' : undefined}
          aria-describedby={describedBy()}
          onInput={(event) => props.onInput(event.currentTarget.value)}
          onBlur={() => props.onBlur?.()}
          class={[
            'w-full rounded-lg border bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
            props.error
              ? 'border-danger focus:border-danger focus:ring-danger/30'
              : 'border-border-strong focus:border-primary focus:ring-ring/30',
            props.suffix ? 'pe-10' : undefined,
            props.inputClass,
          ]}
        />
        <Show when={props.suffix}>
          <div class="absolute inset-y-0 end-0 flex items-center pe-1.5">{props.suffix}</div>
        </Show>
      </div>

      <Show when={props.error}>
        {(error) => (
          <p id={errorId()} class="text-xs font-medium text-danger">
            {error()}
          </p>
        )}
      </Show>
      <Show when={props.hint && !props.error}>
        {(hint) => (
          <p id={hintId()} class="text-xs leading-relaxed text-muted">
            {hint()}
          </p>
        )}
      </Show>
    </div>
  );
}
