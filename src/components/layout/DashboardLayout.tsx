'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Sidebar, { SIDEBAR_WIDTH } from './Sidebar';
import Header from './Header';
import getTheme from '@/theme/theme';
import { useThemeMode } from '@/providers/ThemeModeContext';
import {
  authService,
  clearAuthSession,
  isDashboardAdmin,
  saveAuthUser,
} from '@/services/authService';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { mode } = useThemeMode();
  const dashboardTheme = React.useMemo(() => createTheme(getTheme(mode), {
    palette: {
      primary: {
        main: '#2563EB',
        light: '#3B82F6',
        dark: '#1D4ED8',
        contrastText: '#FFFFFF',
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          contained: {
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            border: '1px solid #2563EB',
            '&:hover': {
              backgroundColor: '#1D4ED8',
              borderColor: '#1D4ED8',
            },
          },
          outlinedPrimary: {
            color: '#1D4ED8',
            borderColor: '#93C5FD',
            '&:hover': {
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37,99,235,0.06)',
            },
          },
          textPrimary: {
            color: '#1D4ED8',
            '&:hover': { backgroundColor: 'rgba(37,99,235,0.06)' },
          },
        },
      },
    },
  }), [mode]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accessState, setAccessState] = useState<'checking' | 'allowed' | 'unavailable'>('checking');
  const [retryCount, setRetryCount] = useState(0);

  const handleDrawerToggle = useCallback(() => {
    setMobileOpen((prev) => !prev);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    let active = true;

    const verifyDashboardAccess = async () => {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        const user = await authService.getCurrentUser();
        if (!active) return;

        if (!isDashboardAdmin(user.role)) {
          clearAuthSession();
          router.replace('/login');
          return;
        }

        saveAuthUser(user);
        setAccessState('allowed');
      } catch (error: unknown) {
        if (!active) return;

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          clearAuthSession();
          router.replace('/login');
          return;
        }

        setAccessState('unavailable');
      }
    };

    void verifyDashboardAccess();
    return () => {
      active = false;
    };
  }, [retryCount, router]);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [mode]);

  return (
    <ThemeProvider theme={dashboardTheme}>
      <Box
        sx={(theme) => ({
          minHeight: '100vh',
          bgcolor: theme.palette.background.default,
          color: theme.palette.text.primary,
        })}
      >
      <Box
        aria-hidden={accessState !== 'allowed'}
        inert={accessState !== 'allowed'}
        sx={{
          display: 'flex',
          minHeight: '100vh',
          visibility: accessState === 'allowed' ? 'visible' : 'hidden',
        }}
      >
        <React.Suspense fallback={<Box sx={{ width: { xs: 0, md: SIDEBAR_WIDTH }, flexShrink: 0 }} />}>
          <Sidebar mobileOpen={mobileOpen} onMobileClose={handleDrawerClose} />
        </React.Suspense>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` },
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: (theme) => theme.palette.background.default,
          }}
        >
          <Header onToggleMobileSidebar={handleDrawerToggle} />

          <Box
            sx={{
              flex: 1,
              p: { xs: 2, sm: 2.5, md: 3 },
              maxWidth: 1400,
              width: '100%',
              mx: 'auto',
            }}
          >
            <React.Suspense
              fallback={
                <Box sx={{ minHeight: '40vh', display: 'grid', placeItems: 'center' }}>
                  <CircularProgress size={26} />
                </Box>
              }
            >
              {children}
            </React.Suspense>
          </Box>
        </Box>
      </Box>

      {accessState !== 'allowed' && (
        <Box
          role={accessState === 'checking' ? 'status' : undefined}
          aria-live={accessState === 'checking' ? 'polite' : undefined}
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: (theme) => theme.zIndex.modal + 1,
            display: 'grid',
            placeItems: 'center',
            bgcolor: (theme) => theme.palette.background.default,
            p: 2,
          }}
        >
          {accessState === 'checking' ? (
            <CircularProgress size={28} />
          ) : (
            <Box sx={{ maxWidth: 420, textAlign: 'center' }}>
              <Alert severity="error" sx={{ mb: 2 }}>
                Không thể xác minh phiên đăng nhập. Vui lòng kiểm tra kết nối tới máy chủ.
              </Alert>
              <Button variant="outlined" onClick={() => {
                setAccessState('checking');
                setRetryCount((count) => count + 1);
              }}>
                Thử lại
              </Button>
            </Box>
          )}
        </Box>
      )}
      </Box>
    </ThemeProvider>
  );
};

export default DashboardLayout;
