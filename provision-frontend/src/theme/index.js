import { createTheme } from '@mui/material/styles'

const getTheme = (mode) => createTheme({
  palette: {
    mode,
    ...(mode === 'dark' ? {
      primary:   { main: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
      secondary: { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2' },
      background: { default: '#0f0f1a', paper: '#1a1a2e' },
      surface: { main: '#16213e' },
      error:   { main: '#f43f5e' },
      warning: { main: '#f59e0b' },
      success: { main: '#10b981' },
      info:    { main: '#06b6d4' },
      text:    { primary: '#f1f5f9', secondary: '#94a3b8' },
      divider: 'rgba(255,255,255,0.08)',
    } : {
      primary:   { main: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
      secondary: { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2' },
      background: { default: '#f1f5f9', paper: '#ffffff' },
      error:   { main: '#f43f5e' },
      warning: { main: '#f59e0b' },
      success: { main: '#10b981' },
      info:    { main: '#06b6d4' },
      text:    { primary: '#0f172a', secondary: '#475569' },
      divider: 'rgba(0,0,0,0.08)',
    }),
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 14px rgba(99,102,241,0.35)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: mode === 'dark'
            ? '0 4px 24px rgba(0,0,0,0.4)'
            : '0 4px 24px rgba(99,102,241,0.07)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: mode === 'dark'
              ? '0 8px 40px rgba(0,0,0,0.6)'
              : '0 8px 40px rgba(99,102,241,0.15)',
          },
        }),
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { borderRadius: 10 },
        },
      },
    },
  },
})

export default getTheme
