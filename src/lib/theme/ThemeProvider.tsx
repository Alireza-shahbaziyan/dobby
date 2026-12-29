import { createContext, useContext, type ParentProps } from 'solid-js';
import { createThemeStore, type ThemeStore } from './theme';

const ThemeContext = createContext<ThemeStore>();

export function ThemeProvider(props: ParentProps) {
  const store = createThemeStore();
  return <ThemeContext value={store}>{props.children}</ThemeContext>;
}

export function useTheme(): ThemeStore {
  return useContext(ThemeContext);
}

export { ThemeContext };
