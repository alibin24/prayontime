export const palette = {
  emerald: '#0F5132',
  emeraldDeep: '#0A3D25',
  emeraldLight: '#1E7A4D',
  cream: '#FAF7F2',
  creamDark: '#EFE8DB',
  midnight: '#0B1726',
  midnightHigh: '#152236',
  midnightLow: '#070E1A',
  gold: '#C9A04E',
  goldMuted: '#A07F3A',
  greenSuccess: '#2E7D4F',
  redDanger: '#B34238',
  yellowWarn: '#D6A84A',
  gray1: '#E6E2D8',
  gray2: '#A8A39A',
  gray3: '#6B6860',
};

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryMuted: string;
  accent: string;
  text: string;
  textMuted: string;
  textInverse: string;
  border: string;
  success: string;
  danger: string;
  warn: string;
  tabBar: string;
  tabBarActive: string;
  tabBarInactive: string;
  overlay: string;
  highlight: string;
};

export const lightColors: ThemeColors = {
  background: palette.cream,
  surface: '#FFFFFF',
  surfaceElevated: palette.creamDark,
  primary: palette.emerald,
  primaryMuted: '#DCE7DF',
  accent: palette.gold,
  text: '#1C2321',
  textMuted: palette.gray3,
  textInverse: palette.cream,
  border: '#E6DFD1',
  success: palette.greenSuccess,
  danger: palette.redDanger,
  warn: palette.yellowWarn,
  tabBar: palette.cream,
  tabBarActive: palette.emerald,
  tabBarInactive: palette.gray3,
  overlay: 'rgba(15, 81, 50, 0.08)',
  highlight: '#E7F1EA',
};

export const darkColors: ThemeColors = {
  background: palette.midnight,
  surface: palette.midnightHigh,
  surfaceElevated: '#1B2A42',
  primary: palette.gold,
  primaryMuted: 'rgba(201, 160, 78, 0.15)',
  accent: palette.gold,
  text: palette.cream,
  textMuted: '#98A2B3',
  textInverse: palette.midnight,
  border: '#1F2D42',
  success: '#5FB286',
  danger: '#E57F76',
  warn: '#E1BB60',
  tabBar: palette.midnightLow,
  tabBarActive: palette.gold,
  tabBarInactive: '#6B7A93',
  overlay: 'rgba(201, 160, 78, 0.12)',
  highlight: 'rgba(201, 160, 78, 0.08)',
};
