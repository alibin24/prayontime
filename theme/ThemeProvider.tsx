import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, lightColors, darkColors } from './colors';

export type ThemeMode = 'light' | 'dark' | 'auto';

type ThemeCtxValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  scheme: 'light' | 'dark';
  colors: ThemeColors;
};

const ThemeCtx = createContext<ThemeCtxValue | null>(null);
const THEME_KEY = '@pot/theme_mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useRNColorScheme() ?? 'light';
  const [mode, setModeState] = useState<ThemeMode>('auto');

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'auto') setModeState(v);
      })
      .catch(() => {});
  }, []);

  const scheme: 'light' | 'dark' = mode === 'auto' ? systemScheme : mode;
  const colors = scheme === 'dark' ? darkColors : lightColors;

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<ThemeCtxValue>(
    () => ({ mode, setMode, scheme, colors }),
    [mode, setMode, scheme, colors],
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme(): ThemeCtxValue {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme must be called inside ThemeProvider');
  return v;
}
