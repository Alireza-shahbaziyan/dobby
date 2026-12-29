import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { flush } from 'solid-js';
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  createThemeStore,
  readStoredTheme,
} from './theme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.style.colorScheme = '';
});

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('theme store', () => {
  test('defaults to light for first-time visitors and applies it', () => {
    expect(readStoredTheme(localStorage)).toBe(DEFAULT_THEME);

    const store = createThemeStore();
    expect(store.theme()).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  test('persists theme changes and restores them on the next store creation', () => {
    const store = createThemeStore();

    store.setTheme('chocolate');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('chocolate');
    expect(document.documentElement.dataset.theme).toBe('chocolate');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    flush();
    expect(store.theme()).toBe('chocolate');

    const restored = createThemeStore();
    expect(restored.theme()).toBe('chocolate');
    expect(document.documentElement.dataset.theme).toBe('chocolate');
  });

  test('switches between all three themes', () => {
    const store = createThemeStore();

    store.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    store.setTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  test('ignores invalid stored values and falls back to light', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(readStoredTheme(localStorage)).toBe('light');

    const store = createThemeStore();
    expect(store.theme()).toBe('light');
  });
});
