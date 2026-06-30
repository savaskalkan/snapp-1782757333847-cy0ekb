// This file contains ONLY theme definitions - no imports, no logic

export const Theme = {
  colors: {
    primary: '#E53935',
    primaryDark: '#B71C1C',
    primaryLight: '#EF9A9A',
    secondary: '#C62828',
    accent: '#FF5252',
    // Backgrounds & surfaces
    background: '#0A0A0F',
    backgroundSecondary: '#12121A',
    surface: '#1A1A28',
    card: '#1E1E30',
    overlay: 'rgba(0,0,0,0.6)',
    // Text
    text: '#F1F1FF',
    textSecondary: '#A0A0C0',
    textMuted: '#5A5A7A',
    textInverse: '#0A0A0F',
    // Lines & states
    border: 'rgba(229,57,53,0.2)',
    divider: 'rgba(255,255,255,0.06)',
    disabled: '#2E2E45',
    placeholder: '#5A5A7A',
    // Status colors
    success: '#10B981',
    error: '#EF4444',
    danger: '#EF4444',
    warning: '#F59E0B',
    info: '#E53935',
    // Neutrals
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
    // Gradient presets
    gradient: {
      primary: ['#E53935', '#C62828'],
      secondary: ['#C62828', '#FF5252'],
      success: ['#10B981', '#34D399'],
      info: ['#E53935', '#EF5350'],
      warning: ['#F59E0B', '#FBBF24'],
      danger: ['#EF4444', '#F87171'],
      dark: ['#0A0A0F', '#1A1A28'],
    },
    // Glassmorphism
    glass: {
      light: 'rgba(255, 255, 255, 0.06)',
      medium: 'rgba(255, 255, 255, 0.1)',
      dark: 'rgba(0, 0, 0, 0.3)',
      border: 'rgba(99, 102, 241, 0.25)',
    },
    // Tab bar / selection states
    selection: {
      active: '#E53935',
      inactive: '#3A3A5A',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
  },
  elevation: {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    xs: {
      shadowColor: '#E53935',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 2,
      elevation: 1,
    },
    sm: {
      shadowColor: '#E53935',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
    },
    md: {
      shadowColor: '#E53935',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
      elevation: 6,
    },
    lg: {
      shadowColor: '#E53935',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.24,
      shadowRadius: 20,
      elevation: 12,
    },
    xl: {
      shadowColor: '#E53935',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.32,
      shadowRadius: 32,
      elevation: 18,
    },
  },
  typography: {
    fontSize: {
      xs: 10,
      sm: 12,
      md: 14,
      regular: 14,
      lg: 16,
      xl: 18,
      xxl: 20,
      title: 20,
      heading: 24,
      display: 32,
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  fontSizes: {
    small: 12,
    regular: 14,
    medium: 16,
    large: 18,
    xlarge: 20,
  },
  animation: {
    fast: 150,
    normal: 300,
    slow: 500,
    verySlow: 800,
  },
  opacity: {
    disabled: 0.4,
    hover: 0.8,
    pressed: 0.6,
    overlay: 0.5,
  },
};

export const AppTheme = Theme;
