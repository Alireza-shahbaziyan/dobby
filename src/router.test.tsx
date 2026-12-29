import { cleanup, fireEvent, render, waitFor, within } from '@solidjs/testing-library';
import { Loading, createRoot, createSignal, flush } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ToastProvider } from './components/ui/ToastProvider';
import { AuthContext } from './features/auth/auth.context';
import type { AuthStore } from './features/auth/auth.store';
import type { AuthState, LoginCredentials } from './features/auth/auth.types';
import { ThemeProvider } from './lib/theme/ThemeProvider';
import { Router } from './router';

function createTestAuthStore(initial: AuthState) {
  let store!: AuthStore;
  const dispose = createRoot((disposeRoot) => {
    const [state, setState] = createSignal<AuthState>(initial);
    store = {
      state,
      restore: async () => undefined,
      login: async (credentials: LoginCredentials) => {
        const admin = { id: 1, username: credentials.username };
        setState({ status: 'authenticated', admin });
        return admin;
      },
      logout: async () => {
        setState({ status: 'unauthenticated', reason: 'logout' });
      },
      handleUnauthorized: () => {
        setState({ status: 'unauthenticated', reason: 'expired' });
      },
    };
    return disposeRoot;
  });
  return { store, dispose };
}

function renderApp(store: AuthStore) {
  return render(() => (
    <ThemeProvider>
      <ToastProvider>
        <AuthContext value={store}>
          <Router>
            {(props) => <Loading fallback={<div>در حال بارگذاری مسیر…</div>}>{props.children}</Loading>}
          </Router>
        </AuthContext>
      </ToastProvider>
    </ThemeProvider>
  ));
}

const settings = {
  face_confidence_threshold: 0.8,
  glasses_confidence_threshold: 0.5,
  smile_confidence_threshold: 0.5,
  min_face_height_ratio: 0.15,
  max_face_height_ratio: 0.72,
  max_face_bottom_ratio: 0.92,
  min_shoulder_width_ratio: 1.25,
  min_shoulder_rows_ratio: 0.01,
};

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('application routing and protection', () => {
  test('redirects unauthenticated visitors from protected routes to the Persian login page with a redirect target', async () => {
    window.history.replaceState({}, '', '/portrait/settings');
    const { store, dispose } = createTestAuthStore({ status: 'unauthenticated', reason: 'initial' });

    renderApp(store);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/login');
      expect(new URLSearchParams(window.location.search).get('redirect')).toBe(
        '/portrait/settings',
      );
    });
    await waitFor(() => {
      expect(within(document.body).getByRole('heading', { name: 'ورود به سامانه' })).toBeInTheDocument();
    });
    expect(within(document.body).getByLabelText(/^نام کاربری/)).toBeInTheDocument();
    expect(within(document.body).getByLabelText(/^رمز عبور/)).toBeInTheDocument();
    dispose();
  });

  test('redirects authenticated admins away from the login page to the Persian overview', async () => {
    window.history.replaceState({}, '', '/login');
    const { store, dispose } = createTestAuthStore({
      status: 'authenticated',
      admin: { id: 1, username: 'admin' },
    });

    renderApp(store);

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => {
      expect(within(document.body).getByRole('heading', { name: 'نمای کلی' })).toBeInTheDocument();
    });
    expect(within(document.body).getAllByText('تنظیمات پرتره').length).toBeGreaterThan(0);
    expect(within(document.body).getAllByText('اعتبارسنجی مدارک').length).toBeGreaterThan(0);
    expect(within(document.body).getAllByRole('link', { name: 'پیش‌نمایش پرتره' }).length).toBeGreaterThan(0);
    dispose();
  });

  test('renders the app shell with current user, Persian theme selector, and logout', async () => {
    const { store, dispose } = createTestAuthStore({
      status: 'authenticated',
      admin: { id: 1, username: 'admin' },
    });
    const logoutSpy = vi.spyOn(store, 'logout');

    renderApp(store);

    await waitFor(() => {
      expect(within(document.body).getByRole('heading', { name: 'نمای کلی' })).toBeInTheDocument();
    });
    expect(within(document.body).getAllByText('admin').length).toBeGreaterThan(0);
    expect(
      within(document.body).getByRole('combobox', { name: 'رنگ قالب' }),
    ).toBeInTheDocument();
    expect(within(document.body).getByRole('navigation', { name: 'ناوبری اصلی' })).toBeInTheDocument();

    fireEvent.click(within(document.body).getByRole('button', { name: 'خروج از حساب' }));
    await waitFor(() => expect(logoutSpy).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(window.location.pathname).toBe('/login'));
    dispose();
  });

  test('loads portrait settings, tracks edits, and saves with the loaded version', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'PUT') {
        const payload = JSON.parse(String(init.body)) as {
          version: number;
          settings: typeof settings;
        };
        return {
          ok: true,
          status: 200,
          statusText: 'OK',
          text: async () =>
            JSON.stringify({
              settings: payload.settings,
              defaults: settings,
              version: payload.version + 1,
              updated_at: '2026-12-29T12:00:00Z',
            }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        text: async () =>
          JSON.stringify({
            settings,
            defaults: settings,
            version: 0,
            updated_at: null,
          }),
      } as Response;
    });
    vi.stubGlobal('fetch', fetchMock);

    window.history.replaceState({}, '', '/portrait/settings');
    const { store, dispose } = createTestAuthStore({
      status: 'authenticated',
      admin: { id: 1, username: 'admin' },
    });
    renderApp(store);

    await waitFor(() => {
      expect(within(document.body).getByRole('heading', { name: 'تنظیمات پرتره' })).toBeInTheDocument();
      expect(within(document.body).getByText('آستانه اطمینان چهره')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      'https://api.test/v1/admin/portrait/settings',
    );
    expect((fetchMock.mock.calls[0][1] as RequestInit).credentials).toBe('include');

    const saveButton = within(document.body).getByRole('button', { name: /ذخیره تغییرات/i });
    expect(saveButton).toBeDisabled();
    expect(within(document.body).getByText('نسخه ۰')).toBeInTheDocument();

    const numericInput = within(document.body).getByLabelText(
      'آستانه اطمینان عینک – مقدار',
    ) as HTMLInputElement;
    expect(numericInput.value).toBe('۰٫۵');
    expect(numericInput).toHaveAttribute('dir', 'ltr');

    fireEvent.input(numericInput, { target: { value: '۰٫۲۵' } });
    flush();

    expect(within(document.body).getByText('تغییرات ذخیره‌نشده')).toBeInTheDocument();
    expect(saveButton).toBeEnabled();
    expect(numericInput.value).toBe('۰٫۲۵');

    fireEvent.click(saveButton);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toBe('https://api.test/v1/admin/portrait/settings');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(String(init.body))).toEqual({
      version: 0,
      settings: { ...settings, glasses_confidence_threshold: 0.25 },
    });
    await waitFor(() => {
      expect(within(document.body).getByText('نسخه ۱')).toBeInTheDocument();
    });
    dispose();
  });

  test('guards in-app navigation when portrait settings have unsaved changes', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () =>
        JSON.stringify({ settings, defaults: settings, version: 0, updated_at: null }),
    }) as Response);
    vi.stubGlobal('fetch', fetchMock);

    window.history.replaceState({}, '', '/portrait/settings');
    const { store, dispose } = createTestAuthStore({
      status: 'authenticated',
      admin: { id: 1, username: 'admin' },
    });
    renderApp(store);

    await waitFor(() => {
      expect(within(document.body).getByText('آستانه اطمینان چهره')).toBeInTheDocument();
    });

    const numericInput = within(document.body).getByLabelText(
      'آستانه اطمینان عینک – مقدار',
    ) as HTMLInputElement;
    fireEvent.input(numericInput, { target: { value: '۰٫۲۵' } });
    flush();

    fireEvent.click(within(document.body).getByRole('link', { name: 'نمای کلی' }));
    flush();

    expect(window.location.pathname).toBe('/portrait/settings');
    await waitFor(() => {
      expect(
        within(document.body).getByRole('dialog', { name: 'خروج با تغییرات ذخیره‌نشده؟' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(within(document.body).getByRole('button', { name: 'ماندن در صفحه' }));
    flush();
    expect(window.location.pathname).toBe('/portrait/settings');

    fireEvent.click(within(document.body).getByRole('link', { name: 'نمای کلی' }));
    flush();
    await waitFor(() => {
      expect(
        within(document.body).getByRole('dialog', { name: 'خروج با تغییرات ذخیره‌نشده؟' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(within(document.body).getByRole('button', { name: 'خروج از صفحه' }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
      expect(within(document.body).getByRole('heading', { name: 'نمای کلی' })).toBeInTheDocument();
    });
    dispose();
  });
});
