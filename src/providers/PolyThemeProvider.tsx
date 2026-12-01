import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { OddsFormat, PolyTheme } from '../tokens';

export interface PolyThemeContextValue {
  theme: PolyTheme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: PolyTheme) => void;
  oddsFormat: OddsFormat;
  setOddsFormat: (format: OddsFormat) => void;
  cornerSmoothing: number;
}

const PolyThemeContext = createContext<PolyThemeContextValue | null>(null);

export interface PolyThemeProviderProps {
  children: React.ReactNode;
  theme?: PolyTheme;
  defaultTheme?: PolyTheme;
  onThemeChange?: (theme: PolyTheme) => void;
  oddsFormat?: OddsFormat;
  defaultOddsFormat?: OddsFormat;
  onOddsFormatChange?: (format: OddsFormat) => void;
  cornerSmoothing?: number;
  applyToDocument?: boolean;
  className?: string;
}

export function PolyThemeProvider({
  children,
  theme: controlledTheme,
  defaultTheme = 'light',
  onThemeChange,
  oddsFormat: controlledOddsFormat,
  defaultOddsFormat = 'percentage',
  onOddsFormatChange,
  cornerSmoothing = 1,
  applyToDocument = false,
  className,
}: PolyThemeProviderProps) {
  const [uncontrolledTheme, setUncontrolledTheme] = useState<PolyTheme>(defaultTheme);
  const [uncontrolledOddsFormat, setUncontrolledOddsFormat] = useState<OddsFormat>(defaultOddsFormat);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const theme = controlledTheme ?? uncontrolledTheme;
  const oddsFormat = controlledOddsFormat ?? uncontrolledOddsFormat;
  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  const setTheme = (next: PolyTheme) => {
    if (controlledTheme === undefined) setUncontrolledTheme(next);
    onThemeChange?.(next);
  };

  const setOddsFormat = (next: OddsFormat) => {
    if (controlledOddsFormat === undefined) setUncontrolledOddsFormat(next);
    onOddsFormatChange?.(next);
  };

  useEffect(() => {
    if (!applyToDocument || typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.setAttribute('data-odds-format', oddsFormat);
    document.documentElement.style.setProperty('--pk-corner-smoothing', String(cornerSmoothing));
  }, [applyToDocument, resolvedTheme, oddsFormat, cornerSmoothing]);

  const value = useMemo<PolyThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      oddsFormat,
      setOddsFormat,
      cornerSmoothing,
    }),
    [theme, resolvedTheme, oddsFormat, cornerSmoothing],
  );

  return (
    <PolyThemeContext.Provider value={value}>
      <div
        data-theme={resolvedTheme}
        data-odds-format={oddsFormat}
        style={{ '--pk-corner-smoothing': String(cornerSmoothing) } as React.CSSProperties}
        className={className}
      >
        {children}
      </div>
    </PolyThemeContext.Provider>
  );
}

export function usePolyTheme(): PolyThemeContextValue {
  const ctx = useContext(PolyThemeContext);
  if (!ctx) {
    return {
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: () => { },
      oddsFormat: 'percentage',
      setOddsFormat: () => { },
      cornerSmoothing: 1,
    };
  }
  return ctx;
}
