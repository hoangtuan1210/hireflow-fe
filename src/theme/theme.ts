'use client';

import { createTheme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

const getTheme = (mode: ThemeMode) => {
  const isDark = mode === 'dark';
  const colors = {
    textPrimary: isDark ? '#FAFAFA' : '#09090B',
    textBody: isDark ? '#E4E4E7' : '#27272A',
    textSecondary: isDark ? '#A1A1AA' : '#71717A',
    textMuted: isDark ? '#71717A' : '#A1A1AA',
    surface: isDark ? '#18181B' : '#FFFFFF',
    surfaceSubtle: isDark ? '#27272A' : '#FAFAFA',
    border: isDark ? '#3F3F46' : '#E4E4E7',
    borderSubtle: isDark ? '#27272A' : '#F4F4F5',
    button: isDark ? '#F4F4F5' : '#18181B',
    buttonText: isDark ? '#18181B' : '#FFFFFF',
  };

  return createTheme({
  palette: {
    mode,
    primary: {
      main: colors.button,
      light: isDark ? '#FFFFFF' : '#27272A',
      dark: isDark ? '#D4D4D8' : '#09090B',
      contrastText: colors.buttonText,
    },
    secondary: {
      main: '#71717A', // Neutral Zinc 500
      light: '#A1A1AA',
      dark: '#52525B',
    },
    background: {
      default: isDark ? '#09090B' : '#FAFAFA',
      paper: colors.surface,
    },
    text: {
      primary: colors.textPrimary,
      secondary: colors.textSecondary,
    },
    divider: colors.border,
    success: {
      main: '#15803D',
      light: '#F0FDF4',
      dark: '#166534',
    },
    warning: {
      main: '#B45309',
      light: '#FFFBEB',
      dark: '#92400E',
    },
    error: {
      main: '#B91C1C',
      light: '#FEF2F2',
      dark: '#991B1B',
    },
    info: {
      main: '#0369A1',
      light: '#F0F9FF',
      dark: '#075985',
    },
  },

  typography: {
    fontFamily: 'var(--font-roboto), Roboto, Arial, sans-serif',
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      letterSpacing: '-0.025em',
      color: colors.textPrimary,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.1875rem',
      letterSpacing: '-0.02em',
      color: colors.textPrimary,
    },
    h6: {
      fontWeight: 600,
      fontSize: '0.9375rem',
      letterSpacing: '-0.015em',
      color: colors.textPrimary,
    },
    subtitle1: {
      fontSize: '0.875rem',
      color: colors.textSecondary,
    },
    subtitle2: {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: colors.textSecondary,
    },
    body1: {
      fontSize: '0.875rem',
      color: colors.textBody,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.8125rem',
      color: colors.textSecondary,
      lineHeight: 1.45,
    },
    caption: {
      fontSize: '0.75rem',
      color: colors.textMuted,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      fontSize: '0.8125rem',
    },
  },

  shape: {
    borderRadius: 8,
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: 'none',
          padding: '6px 14px',
          fontWeight: 500,
          fontSize: '0.8125rem',
          transition: 'all 0.15s ease-in-out',
        },
        contained: {
          backgroundColor: colors.button,
          color: colors.buttonText,
          border: `1px solid ${colors.button}`,
          '&:hover': {
            backgroundColor: isDark ? '#E4E4E7' : '#27272A',
            borderColor: isDark ? '#E4E4E7' : '#27272A',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: colors.border,
          color: colors.textPrimary,
          backgroundColor: colors.surface,
          '&:hover': {
            borderColor: isDark ? '#52525B' : '#D4D4D8',
            backgroundColor: colors.surfaceSubtle,
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.surface,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.surface,
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: colors.surfaceSubtle,
          fontWeight: 600,
          color: colors.textSecondary,
          fontSize: '0.75rem',
          letterSpacing: '0.02em',
          borderBottom: `1px solid ${colors.border}`,
          padding: '10px 14px',
        },
        body: {
          fontSize: '0.8125rem',
          borderBottom: `1px solid ${colors.borderSubtle}`,
          padding: '12px 14px',
          color: colors.textBody,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: 5,
          fontSize: '0.75rem',
          height: 22,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: colors.border,
        },
      },
    },
  },
  });
};

export default getTheme;
