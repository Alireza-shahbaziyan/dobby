import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { flush } from 'solid-js';
import { createThemeStore, THEME_STORAGE_KEY } from '../../lib/theme/theme';
import { ThemeContext } from '../../lib/theme/ThemeProvider';
import { ThemeSelector } from './ThemeSelector';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('<ThemeSelector />', () => {
  test('lists all three Persian theme names and applies the selected theme', () => {
    const store = createThemeStore();
    const { getByRole, getAllByRole } = render(() => (
      <ThemeContext value={store}>
        <ThemeSelector />
      </ThemeContext>
    ));

    const select = getByRole('combobox', { name: 'رنگ قالب' }) as HTMLSelectElement;
    expect(select).toHaveAttribute('aria-label', 'رنگ قالب');
    expect(select.value).toBe('light');
    expect(getAllByRole('option').map((option) => option.textContent)).toEqual([
      'روشن',
      'تیره',
      'شکلاتی',
    ]);

    fireEvent.change(select, { target: { value: 'dark' } });
    flush();

    expect(store.theme()).toBe('dark');
    expect(select.value).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    fireEvent.change(select, { target: { value: 'chocolate' } });
    flush();

    expect(store.theme()).toBe('chocolate');
    expect(document.documentElement.dataset.theme).toBe('chocolate');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('chocolate');
  });
});
