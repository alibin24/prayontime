export const fontFamilies = {
  serif: 'Amiri_400Regular',
  serifBold: 'Amiri_700Bold',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansBold: 'Inter_700Bold',
} as const;

export const type = {
  displayXL: { fontFamily: fontFamilies.serifBold, fontSize: 40, lineHeight: 48 },
  display: { fontFamily: fontFamilies.serifBold, fontSize: 28, lineHeight: 34 },
  title: { fontFamily: fontFamilies.serif, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: fontFamilies.sansBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamilies.sans, fontSize: 16, lineHeight: 22 },
  bodyMedium: { fontFamily: fontFamilies.sansMedium, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fontFamilies.sans, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamilies.sansMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  arabic: { fontFamily: fontFamilies.arabic, fontSize: 22 },
  arabicLarge: { fontFamily: fontFamilies.arabicBold, fontSize: 28 },
  numberLarge: { fontFamily: fontFamilies.serifBold, fontSize: 44, lineHeight: 48 },
} as const;

export type TypeVariant = keyof typeof type;
