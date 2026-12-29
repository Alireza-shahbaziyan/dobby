import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { flush } from 'solid-js';
import { ApiError } from '../../../lib/api/api-error';
import { LoginForm } from './LoginForm';

afterEach(() => cleanup());

describe('<LoginForm />', () => {
  test('shows Persian validation errors and does not submit an empty form', () => {
    const onSubmit = vi.fn(async () => undefined);
    const { getByRole, getByText } = render(() => <LoginForm onSubmit={onSubmit} />);

    fireEvent.click(getByRole('button', { name: 'ورود به سامانه' }));
    flush();

    expect(getByText('نام کاربری الزامی است.')).toBeInTheDocument();
    expect(getByText('رمز عبور الزامی است.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('toggles password visibility with an accessible Persian button', () => {
    const { getByLabelText, getByRole } = render(() => (
      <LoginForm onSubmit={vi.fn(async () => undefined)} />
    ));

    const password = getByLabelText(/^رمز عبور/) as HTMLInputElement;
    expect(password.type).toBe('password');

    const toggle = getByRole('button', { name: 'نمایش رمز عبور' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    flush();

    expect(password.type).toBe('text');
    const hide = getByRole('button', { name: 'پنهان کردن رمز عبور' });
    expect(hide).toHaveAttribute('aria-pressed', 'true');
  });

  test('submits trimmed credentials, shows a loading state, and reports server errors', async () => {
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    const { getByLabelText, getByRole } = render(() => <LoginForm onSubmit={onSubmit} />);

    fireEvent.input(getByLabelText(/^نام کاربری/), { target: { value: '  admin  ' } });
    fireEvent.input(getByLabelText(/^رمز عبور/), { target: { value: 'secret' } });
    flush();

    fireEvent.click(getByRole('button', { name: 'ورود به سامانه' }));
    flush();

    expect(onSubmit).toHaveBeenCalledWith({ username: 'admin', password: 'secret' });
    const busyButton = getByRole('button', { name: /در حال ورود/ });
    expect(busyButton).toBeDisabled();

    resolveSubmit();
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(getByRole('button', { name: 'ورود به سامانه' })).toBeEnabled();

    const failing = vi.fn(async () => {
      throw new ApiError('نام کاربری یا رمز عبور نادرست است.', { status: 401 });
    });
    cleanup();
    const rendered = render(() => <LoginForm onSubmit={failing} />);
    fireEvent.input(rendered.getByLabelText(/^نام کاربری/), { target: { value: 'admin' } });
    fireEvent.input(rendered.getByLabelText(/^رمز عبور/), { target: { value: 'wrong' } });
    flush();
    fireEvent.click(rendered.getByRole('button', { name: 'ورود به سامانه' }));
    expect(await rendered.findByText('نام کاربری یا رمز عبور نادرست است.')).toBeInTheDocument();
  });
});
