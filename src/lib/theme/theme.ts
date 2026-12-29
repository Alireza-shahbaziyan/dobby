import { createSignal } from 'solid-js';

export type Theme = 'light' | 'dark' | 'chocolate';

export interface ThemeOption {
  id: Theme;
  label: string;
}

export const THEMES: readonly ThemeOption[] = [
  { id: 'light', label: 'روشن' },
  { id: 'dark', label: 'تیره' },
  { id: 'chocolate', label: 'شکلاتی' },
];

export const DEFAULT_THEME: Theme = 'light';
export const THEME_STORAGE_KEY = 'dobby.theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'chocolate';
}

export function readStoredTheme(
  storage: Pick<Storage, 'getItem'> | undefined,
): Theme {
  if (!storage) return DEFAULT_THEME;
  try {
    const stored = storage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme: Theme, root?: HTMLElement): void {
  if (!root) return;
  root.dataset.theme = theme;
  root.style.colorScheme = theme === 'light' ? 'light' : 'dark';
}

export interface ThemeStore {
  theme: () => Theme;
  setTheme(theme: Theme): void;
}

export function createThemeStore(options?: {
  storage?: Storage;
  root?: HTMLElement;
}): ThemeStore {
  const storage =
    options && 'storage' in options
      ? options.storage
      : typeof localStorage !== 'undefined'
        ? localStorage
        : undefined;
  const root =
    options && 'root' in options
      ? options.root
      : typeof document !== 'undefined'
        ? document.documentElement
        : undefined;

  const initial = readStoredTheme(storage);
  const [theme, setThemeSignal] = createSignal<Theme>(initial);
  if (root) applyTheme(initial, root);

  function setTheme(next: Theme): void {
    if (!isTheme(next)) return;
    setThemeSignal(next);
    if (storage) {
      try {
        storage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Storage can be unavailable (private mode / quota); the theme still applies for the session.
      }
    }
    if (root) applyTheme(next, root);
  }

  return { theme, setTheme };
}
