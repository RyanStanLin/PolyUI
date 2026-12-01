import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  cornerSmoothing = 0.6,
  applyToDocument = false,
  className,
}: PolyThemeProviderProps) {
  const [uncontrolledTheme, setUncontrolledTheme] = useState<PolyTheme>(defaultTheme);
  const [uncontrolledOddsFormat, setUncontrolledOddsFormat] =
    useState<OddsFormat>(defaultOddsFormat);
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

  const setTheme = useCallback(
    (next: PolyTheme) => {
      if (controlledTheme === undefined) setUncontrolledTheme(next);
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange],
  );

  const setOddsFormat = useCallback(
    (next: OddsFormat) => {
      if (controlledOddsFormat === undefined) setUncontrolledOddsFormat(next);
      onOddsFormatChange?.(next);
    },
    [controlledOddsFormat, onOddsFormatChange],
  );

  useEffect(() => {
    if (!applyToDocument || typeof document === 'undefined') return;
    const root = document.documentElement;
    const previousTheme = root.getAttribute('data-theme');
    const previousOdds = root.getAttribute('data-odds-format');
    const previousSmoothing = root.style.getPropertyValue('--pk-corner-smoothing');
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.setAttribute('data-odds-format', oddsFormat);
    document.documentElement.style.setProperty('--pk-corner-smoothing', String(cornerSmoothing));
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', previousTheme);
      if (previousOdds === null) root.removeAttribute('data-odds-format');
      else root.setAttribute('data-odds-format', previousOdds);
      if (previousSmoothing) root.style.setProperty('--pk-corner-smoothing', previousSmoothing);
      else root.style.removeProperty('--pk-corner-smoothing');
    };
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
    [theme, resolvedTheme, oddsFormat, cornerSmoothing, setTheme, setOddsFormat],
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
      setTheme: () => {},
      oddsFormat: 'percentage',
      setOddsFormat: () => {},
      cornerSmoothing: 0.6,
    };
  }
  return ctx;
}
