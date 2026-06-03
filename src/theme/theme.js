import { createTheme, alpha } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1565C0',
      light: '#42A5F5',
      dark: '#0D47A1',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#26C6DA',
      light: '#80DEEA',
      dark: '#00838F',
    },
    background: {
      default: '#F5F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A2138',
      secondary: '#5A6478',
    },
    success: {
      main: '#2E7D32',
      light: '#4CAF50',
    },
    error: {
      main: '#C62828',
      light: '#EF5350',
    },
    warning: {
      main: '#F57F17',
      light: '#FFB74D',
    },
    divider: alpha('#1565C0', 0.08),
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 800,
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 600,
    },
    h5: {
      fontSize: '1.1rem',
      fontWeight: 600,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
    caption: {
      fontSize: '0.75rem',
      color: '#5A6478',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 3px rgba(13,71,161,0.06), 0 1px 2px rgba(13,71,161,0.04)',
    '0 2px 6px rgba(13,71,161,0.08), 0 1px 3px rgba(13,71,161,0.06)',
    '0 4px 12px rgba(13,71,161,0.10), 0 2px 4px rgba(13,71,161,0.06)',
    '0 6px 16px rgba(13,71,161,0.12), 0 3px 6px rgba(13,71,161,0.08)',
    '0 8px 24px rgba(13,71,161,0.14), 0 4px 8px rgba(13,71,161,0.08)',
    '0 12px 32px rgba(13,71,161,0.16), 0 6px 12px rgba(13,71,161,0.10)',
    '0 16px 48px rgba(13,71,161,0.18), 0 8px 16px rgba(13,71,161,0.10)',
    '0 20px 56px rgba(13,71,161,0.20), 0 10px 20px rgba(13,71,161,0.12)',
    ...Array(16).fill('0 24px 64px rgba(13,71,161,0.22), 0 12px 24px rgba(13,71,161,0.14)'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          scrollbarColor: '#B0BEC5 transparent',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#B0BEC5',
            borderRadius: '3px',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontSize: '0.95rem',
          boxShadow: 'none',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(21,101,192,0.25)',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1565C0 0%, #1976D2 50%, #42A5F5 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 50%, #1E88E5 100%)',
          },
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px',
          },
        },
        sizeLarge: {
          padding: '14px 32px',
          fontSize: '1.05rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(21,101,192,0.06)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            transition: 'all 0.2s ease',
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(21,101,192,0.12)',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          height: 8,
          backgroundColor: alpha('#1565C0', 0.08),
        },
        bar: {
          borderRadius: 8,
          background: 'linear-gradient(90deg, #1565C0, #42A5F5)',
        },
      },
    },
    MuiStepper: {
      styleOverrides: {
        root: {
          padding: '16px 0',
        },
      },
    },
    MuiStepIcon: {
      styleOverrides: {
        root: {
          fontSize: '1.8rem',
          '&.Mui-completed': {
            color: '#2E7D32',
          },
          '&.Mui-active': {
            color: '#1565C0',
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          boxShadow: '0 6px 20px rgba(21,101,192,0.3)',
          '&:hover': {
            boxShadow: '0 8px 28px rgba(21,101,192,0.4)',
          },
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          height: 6,
        },
        thumb: {
          width: 20,
          height: 20,
          '&:hover, &.Mui-focusVisible': {
            boxShadow: '0 0 0 8px rgba(21,101,192,0.16)',
          },
        },
        track: {
          borderRadius: 3,
        },
        rail: {
          borderRadius: 3,
          opacity: 0.2,
        },
      },
    },
  },
});

export default theme;
