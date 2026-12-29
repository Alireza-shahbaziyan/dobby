import { Show, createMemo, createSignal, onSettled } from 'solid-js';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { TextField } from '../../../components/ui/TextField';
import { IconEye, IconEyeOff, IconLock } from '../../../components/ui/icons';
import { getErrorMessage } from '../../../lib/api/api-error';
import {
  validateLoginForm,
  type LoginCredentials,
  type LoginFormValues,
} from '../auth.types';

export interface LoginFormProps {
  onSubmit: (credentials: LoginCredentials) => Promise<void>;
}

export function LoginForm(props: LoginFormProps) {
  const [username, setUsername] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [showPassword, setShowPassword] = createSignal(false);
  const [touched, setTouched] = createSignal({ username: false, password: false });
  const [submitted, setSubmitted] = createSignal(false);
  const [submitting, setSubmitting] = createSignal(false);
  const [serverError, setServerError] = createSignal<string | null>(null);

  let active = true;
  onSettled(() => () => {
    active = false;
  });

  const values = (): LoginFormValues => ({ username: username(), password: password() });
  const validation = createMemo(() => validateLoginForm(values()));

  function fieldError(field: keyof LoginFormValues): string | undefined {
    if (!submitted() && !touched()[field]) return undefined;
    const result = validation();
    return result.ok ? undefined : result.errors[field];
  }

  async function handleSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    setSubmitted(true);
    setTouched({ username: true, password: true });

    const result = validateLoginForm(values());
    if (!result.ok) return;

    setServerError(null);
    setSubmitting(true);
    try {
      await props.onSubmit(result.data);
    } catch (error) {
      if (active) setServerError(getErrorMessage(error));
    } finally {
      if (active) setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} novalidate class="space-y-5">
      <Show when={serverError()}>
        {(message) => (
          <Alert variant="danger" title="ورود ناموفق بود">
            {message()}
          </Alert>
        )}
      </Show>

      <TextField
        id="login-username"
        name="username"
        label="نام کاربری"
        value={username()}
        onInput={(value) => {
          setUsername(value);
          if (serverError()) setServerError(null);
        }}
        onBlur={() => setTouched((current) => ({ ...current, username: true }))}
        error={fieldError('username')}
        placeholder="نام کاربری مدیر را وارد کنید"
        autocomplete="username"
        required
        disabled={submitting()}
        autofocus
      />

      <TextField
        id="login-password"
        name="password"
        label="رمز عبور"
        type={showPassword() ? 'text' : 'password'}
        value={password()}
        onInput={(value) => {
          setPassword(value);
          if (serverError()) setServerError(null);
        }}
        onBlur={() => setTouched((current) => ({ ...current, password: true }))}
        error={fieldError('password')}
        placeholder="رمز عبور را وارد کنید"
        autocomplete="current-password"
        required
        disabled={submitting()}
        suffix={
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={showPassword() ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
            aria-pressed={showPassword() ? 'true' : 'false'}
            disabled={submitting()}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword() ? <IconEyeOff class="h-4 w-4" /> : <IconEye class="h-4 w-4" />}
          </button>
        }
      />

      <Button type="submit" size="lg" class="w-full" loading={submitting()}>
        {submitting() ? 'در حال ورود…' : 'ورود به سامانه'}
      </Button>

      <p class="flex items-start gap-2 text-xs leading-relaxed text-muted">
        <IconLock class="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          نشست شما توسط سرویس وری‌داک با کوکی <bdi dir="ltr">HttpOnly</bdi> مدیریت می‌شود.
          اطلاعات ورود هرگز در مرورگر ذخیره نمی‌شود.
        </span>
      </p>
    </form>
  );
}
