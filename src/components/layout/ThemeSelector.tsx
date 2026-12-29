import { For } from 'solid-js';
import { useTheme } from '../../lib/theme/ThemeProvider';
import { THEMES, type Theme } from '../../lib/theme/theme';
import { IconChevronDown, IconPalette } from '../ui/icons';

export function ThemeSelector() {
  const themeStore = useTheme();

  return (
    <label class="relative inline-flex items-center">
      <span class="sr-only">رنگ قالب</span>
      <IconPalette class="pointer-events-none absolute start-2.5 h-4 w-4 text-muted" />
      <select
        aria-label="رنگ قالب"
        class="h-9 appearance-none rounded-lg border border-border bg-surface ps-8 pe-8 text-sm font-medium text-fg transition-colors hover:bg-surface-elevated focus:outline-none focus:ring-2 focus:ring-ring/30"
        value={themeStore.theme()}
        onChange={(event) => themeStore.setTheme(event.currentTarget.value as Theme)}
      >
        <For each={THEMES}>{(option) => <option value={option.id}>{option.label}</option>}</For>
      </select>
      <IconChevronDown class="pointer-events-none absolute end-2.5 h-3.5 w-3.5 text-muted" />
    </label>
  );
}
