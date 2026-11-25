
'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import getTheme from '@/theme/theme';
import { ThemeModeContext } from './ThemeModeContext';

const THEME_STORAGE_KEY = 'hireflow-theme-mode';
const THEME_CHANGE_EVENT = 'hireflow-theme-mode-change';

function getStoredThemeMode(): 'light' | 'dark' {
  return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
}

function getServerThemeMode(): 'light' {
  return 'light';
}

function subscribeToThemeMode(onChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );
  const mode = useSyncExternalStore(
    subscribeToThemeMode,
    getStoredThemeMode,
    getServerThemeMode
  );

  const toggleMode = useCallback(() => {
    const nextMode = getStoredThemeMode() === 'light' ? 'dark' : 'light';
    window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);
  const theme = useMemo(() => getTheme('light'), []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ThemeModeContext.Provider value={{ mode, toggleMode }}>
          {children}
        </ThemeModeContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
