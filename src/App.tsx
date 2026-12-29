import { Title } from '@solidjs/meta';
import { Loading, Show } from 'solid-js';
import { AuthProvider } from './features/auth/auth.context';
import { ThemeProvider } from './lib/theme/ThemeProvider';
import { ToastProvider } from './components/ui/ToastProvider';
import { FullPageLoader } from './components/ui/FullPageLoader';
import { BrandMark } from './components/ui/BrandMark';
import { validateStartupConfig } from './lib/config';
import { Router } from './router';
import './App.css';

const startupConfig = validateStartupConfig();

function ConfigErrorScreen(props: { message: string }) {
  return (
    <>
      <Title>خطای پیکربندی · دابی</Title>
      <main class="flex min-h-screen items-center justify-center bg-bg px-4 py-12 text-fg">
        <div class="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 shadow-card">
          <div class="flex items-center gap-3">
            <BrandMark class="h-10 w-10" />
            <div>
              <p class="text-sm font-semibold text-fg">دابی</p>
              <p class="text-xs text-muted">خطای پیکربندی</p>
            </div>
          </div>
          <h1 class="mt-6 text-xl font-semibold text-fg">
            برنامه پیکربندی نشده است
          </h1>
          <p class="mt-2 text-sm leading-relaxed text-muted">{props.message}</p>
          <pre
            class="mt-4 overflow-x-auto rounded-xl border border-border bg-surface-elevated p-4 font-mono text-xs text-fg"
            dir="ltr"
          >
            VITE_API_BASE_URL=https://veridoc.ruff.ir
          </pre>
          <p class="mt-3 text-xs leading-relaxed text-muted">
            در ریشه پروژه یک فایل <code class="font-mono">.env</code> با الگوگیری از{' '}
            <code class="font-mono">.env.example</code> بسازید، سپس سرور توسعه را دوباره اجرا یا
            برنامه را دوباره build کنید.
          </p>
        </div>
      </main>
    </>
  );
}

export default function App() {
  const configError = startupConfig.ok ? null : startupConfig.error;

  return (
    <Show
      when={startupConfig.ok}
      fallback={
        <ConfigErrorScreen message={configError ?? 'پیکربندی برنامه نامعتبر است.'} />
      }
    >
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <Title>دابی</Title>
            <Router>
              {(props) => (
                <Loading fallback={<FullPageLoader message="در حال بارگذاری…" />}>
                  {props.children}
                </Loading>
              )}
            </Router>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Show>
  );
}
