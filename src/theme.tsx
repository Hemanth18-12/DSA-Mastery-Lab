import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useStore } from './store';
export type Theme = 'dark' | 'light' | 'system';
const ThemeContext = createContext({
  theme: 'system' as Theme,
  resolved: 'dark',
  setTheme: (_theme: Theme) => {},
});
export const useTheme = () => useContext(ThemeContext);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
      try {
        const saved = localStorage.getItem('dsa-theme');
        return saved === 'light' || saved === 'dark' ? saved : 'system';
      } catch {
        return 'system';
      }
    }),
    [system, setSystem] = useState(() =>
      matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    );
  const resolved = theme === 'system' ? system : theme;
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const change = () => setSystem(media.matches ? 'dark' : 'light');
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
    try {
      localStorage.setItem('dsa-theme', theme);
    } catch {}
  }, [theme, resolved]);
  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme }}>{children}</ThemeContext.Provider>
  );
}
export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  return (
    <label className="theme-picker">
      <span className="sr-only">Theme</span>
      <select
        aria-label="Theme"
        value={theme}
        onChange={(e) => {
          const value = e.target.value as Theme;
          setTheme(value);
          if (useStore.getState().accountId) useStore.getState().patch({ theme: value });
        }}
      >
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="system">System</option>
      </select>
    </label>
  );
}
export function usePalette() {
  const { resolved } = useTheme();
  const read = () => {
    const css = getComputedStyle(document.documentElement);
    return {
      surface: css.getPropertyValue('--surface').trim(),
      elevated: css.getPropertyValue('--elevated').trim(),
      primary: css.getPropertyValue('--primary').trim(),
      primaryInk: css.getPropertyValue('--primary-ink').trim(),
      text: css.getPropertyValue('--text').trim(),
      secondary: css.getPropertyValue('--text-secondary').trim(),
      border: css.getPropertyValue('--border-strong').trim(),
      success: css.getPropertyValue('--success-border').trim(),
    };
  };
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const id = requestAnimationFrame(() => setColors(read()));
    return () => cancelAnimationFrame(id);
  }, [resolved]);
  return colors;
}
