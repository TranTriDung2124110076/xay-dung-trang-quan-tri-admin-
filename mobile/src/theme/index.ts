import { MD3DarkTheme, MD3LightTheme, MD3Theme } from 'react-native-paper';

export const PremiumTokens = {
  breakpoints: {
    compact: 360,
    tablet: 680,
    wide: 960,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    full: 999,
  },
  typography: {
    display: 34,
    headline: 26,
    title: 18,
    body: 15,
    caption: 12,
  },
  shadow: {
    soft: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
      elevation: 3,
    },
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 10,
      elevation: 2,
    },
    floating: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
      elevation: 10,
    },
  },
};

export interface AppColors {
  primary: string;
  primarySoft: string;
  hero: string;
  heroGradient: [string, string, string];
  secondary: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  text: string;
  subtext: string;
  income: string;
  expense: string;
  warning: string;
  transfer: string;
  border: string;
  card: string;
  muted: string;
  incomeSurface: string;
  expenseSurface: string;
  warningSurface: string;
  transferSurface: string;
}

export const LightAppColors: AppColors = {
  primary: '#0F4C81',
  primarySoft: '#EBF4FC',
  hero: '#0B1F3A',
  heroGradient: ['#0A192F', '#0F3D6E', '#0D7377'],
  secondary: '#059669',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceVariant: '#EDF2F7',
  text: '#0F172A',
  subtext: '#64748B',
  income: '#059669',
  expense: '#E11D48',
  warning: '#D97706',
  transfer: '#4F46E5',
  border: '#E5EBF3',
  card: '#FFFFFF',
  muted: '#94A3B8',
  incomeSurface: '#ECFDF5',
  expenseSurface: '#FFF1F2',
  warningSurface: '#FFFBEB',
  transferSurface: '#EEF2FF',
};

export const DarkAppColors: AppColors = {
  primary: '#38BDF8',
  primarySoft: '#0C2D48',
  hero: '#0B162C',
  heroGradient: ['#091326', '#112A4C', '#0B4F54'],
  secondary: '#34D399',
  background: '#090F1D',
  surface: '#111B2E',
  surfaceVariant: '#1A2740',
  text: '#F8FAFC',
  subtext: '#94A3B8',
  income: '#34D399',
  expense: '#FB7185',
  warning: '#FBBF24',
  transfer: '#818CF8',
  border: '#1F2E47',
  card: '#111B2E',
  muted: '#64748B',
  incomeSurface: '#0B2D24',
  expenseSurface: '#331621',
  warningSurface: '#33250B',
  transferSurface: '#1B1D42',
};

export const LightPaperTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: PremiumTokens.radius.md,
  colors: {
    ...MD3LightTheme.colors,
    primary: LightAppColors.primary,
    secondary: LightAppColors.secondary,
    background: LightAppColors.background,
    surface: LightAppColors.surface,
    surfaceDisabled: LightAppColors.surfaceVariant,
    elevation: {
      level0: 'transparent',
      level1: LightAppColors.surface,
      level2: LightAppColors.surface,
      level3: LightAppColors.surface,
      level4: LightAppColors.surface,
      level5: LightAppColors.surface,
    },
    error: LightAppColors.expense,
    onSurface: LightAppColors.text,
    onSurfaceVariant: LightAppColors.subtext,
    surfaceVariant: LightAppColors.surfaceVariant,
    outline: LightAppColors.border,
    outlineVariant: LightAppColors.border,
  },
};

export const DarkPaperTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: PremiumTokens.radius.md,
  colors: {
    ...MD3DarkTheme.colors,
    primary: DarkAppColors.primary,
    secondary: DarkAppColors.secondary,
    background: DarkAppColors.background,
    surface: DarkAppColors.surface,
    surfaceDisabled: DarkAppColors.surfaceVariant,
    elevation: {
      level0: 'transparent',
      level1: DarkAppColors.surface,
      level2: DarkAppColors.surface,
      level3: DarkAppColors.surface,
      level4: DarkAppColors.surface,
      level5: DarkAppColors.surface,
    },
    error: DarkAppColors.expense,
    onSurface: DarkAppColors.text,
    onSurfaceVariant: DarkAppColors.subtext,
    surfaceVariant: DarkAppColors.surfaceVariant,
    outline: DarkAppColors.border,
    outlineVariant: DarkAppColors.border,
  },
};

export function useAppColors(isDark: boolean): AppColors {
  return isDark ? DarkAppColors : LightAppColors;
}
