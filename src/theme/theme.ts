'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#18181B', // Deep Charcoal / Zinc 900
      light: '#27272A',
      dark: '#09090B',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#71717A', // Neutral Zinc 500
      light: '#A1A1AA',
      dark: '#52525B',
    },
    background: {
      default: '#FAFAFA', // Warm off-white
      paper: '#FFFFFF',
    },
    text: {
      primary: '#09090B',
      secondary: '#71717A',
    },
    divider: '#E4E4E7',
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
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Inter"',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      letterSpacing: '-0.025em',
      color: '#09090B',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.1875rem',
      letterSpacing: '-0.02em',
      color: '#09090B',
    },
    h6: {
      fontWeight: 600,
      fontSize: '0.9375rem',
      letterSpacing: '-0.015em',
      color: '#09090B',
    },
    subtitle1: {
      fontSize: '0.875rem',
      color: '#71717A',
    },
    subtitle2: {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: '#71717A',
    },
    body1: {
      fontSize: '0.875rem',
      color: '#27272A',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.8125rem',
      color: '#71717A',
      lineHeight: 1.45,
    },
    caption: {
      fontSize: '0.75rem',
      color: '#A1A1AA',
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
          backgroundColor: '#18181B',
          color: '#FFFFFF',
          border: '1px solid #18181B',
          '&:hover': {
            backgroundColor: '#27272A',
            borderColor: '#27272A',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: '#E4E4E7',
          color: '#18181B',
          backgroundColor: '#FFFFFF',
          '&:hover': {
            borderColor: '#D4D4D8',
            backgroundColor: '#F4F4F5',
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
          border: '1px solid #E4E4E7',
          backgroundColor: '#FFFFFF',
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
          border: '1px solid #E4E4E7',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: '#FAFAFA',
          fontWeight: 600,
          color: '#71717A',
          fontSize: '0.75rem',
          letterSpacing: '0.02em',
          borderBottom: '1px solid #E4E4E7',
          padding: '10px 14px',
        },
        body: {
          fontSize: '0.8125rem',
          borderBottom: '1px solid #F4F4F5',
          padding: '12px 14px',
          color: '#27272A',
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
          borderColor: '#E4E4E7',
        },
      },
    },
  },
});

export default theme;
