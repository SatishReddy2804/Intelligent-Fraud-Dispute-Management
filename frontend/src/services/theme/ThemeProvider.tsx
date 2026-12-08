import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentTheme = 'ocean' | 'indigo' | 'emerald' | 'midnight' | 'graphite';

export const ACCENT_THEMES: { id: AccentTheme; name: string; swatch: string }[] = [
  { id: 'ocean', name: 'Ocean Blue', swatch: '#0284c7' },
  { id: 'indigo', name: 'Royal Indigo', swatch: '#4f46e5' },
  { id: 'emerald', name: 'Emerald', swatch: '#059669' },
  { id: 'midnight', name: 'Midnight', swatch: '#2563eb' },
  { id: 'graphite', name: 'Graphite', swatch: '#475569' },
];

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  accent: AccentTheme;
  setMode: (mode: ThemeMode) => void;
  setAccent: (accent: AccentTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const MODE_KEY = 'safetrace-theme-mode';
const ACCENT_KEY = 'safetrace-accent';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(MODE_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  });

  const [accent, setAccentState] = useState<AccentTheme>(() => {
    const saved = localStorage.getItem(ACCENT_KEY);
    return saved === 'ocean' || saved === 'indigo' || saved === 'emerald' || saved === 'midnight' || saved === 'graphite'
      ? saved
      : 'ocean';
  });

  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-accent', accent);
  }, [resolvedTheme, accent]);

  const setMode = (next: ThemeMode) => {
    localStorage.setItem(MODE_KEY, next);
    setModeState(next);
  };

  const setAccent = (next: AccentTheme) => {
    localStorage.setItem(ACCENT_KEY, next);
    setAccentState(next);
  };

  const value = useMemo(
    () => ({ mode, resolvedTheme, accent, setMode, setAccent }),
    [mode, resolvedTheme, accent]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
