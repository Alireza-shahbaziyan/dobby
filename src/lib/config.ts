export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

export interface AppConfig {
  apiBaseUrl: string;
}

export interface ConfigEnv {
  VITE_API_BASE_URL?: string | undefined;
}

/**
 * Parses and validates public application configuration.
 * Only non-secret, VITE_-prefixed values belong here.
 */
export function parseConfig(env: ConfigEnv): AppConfig {
  const raw = typeof env.VITE_API_BASE_URL === 'string' ? env.VITE_API_BASE_URL.trim() : '';
  if (!raw) {
    throw new ConfigurationError(
      'آدرس پایه API تنظیم نشده است. فایل .env.example را به .env کپی کنید و مقدار VITE_API_BASE_URL را وارد نمایید.',
    );
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ConfigurationError(
      `مقدار VITE_API_BASE_URL باید یک نشانی کامل و معتبر باشد (مقدار دریافتی: «${raw}»).`,
    );
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ConfigurationError('پروتکل VITE_API_BASE_URL باید http یا https باشد.');
  }

  if (url.search || url.hash) {
    throw new ConfigurationError('مقدار VITE_API_BASE_URL نباید شامل پارامترهای کوئری یا fragment باشد.');
  }

  const pathname = url.pathname.replace(/\/+$/, '');
  return { apiBaseUrl: `${url.origin}${pathname}` };
}

export function getConfig(): AppConfig {
  return parseConfig(import.meta.env);
}

export type StartupConfigResult =
  | { ok: true; config: AppConfig }
  | { ok: false; error: string };

export function validateStartupConfig(): StartupConfigResult {
  try {
    return { ok: true, config: getConfig() };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'پیکربندی برنامه نامعتبر است.',
    };
  }
}
