/**
 * Sofia Pro is a commercial Mostardesign font — not available for bundling here.
 * App uses Google Fonts **Sofia Sans** (OFL) as the closest free alternative via
 * `@expo-google-fonts/sofia-sans`. Serif digits (Fraunces) stay only on Kassenbuch
 * summary values for “Verkäufe” / “Summe”.
 */
export const Font = {
  regular: 'SofiaSans_400Regular',
  medium: 'SofiaSans_500Medium',
  semiBold: 'SofiaSans_600SemiBold',
  bold: 'SofiaSans_700Bold',
  /** Serif numerals — Kassenbuch summary only */
  serifBold: 'Fraunces_700Bold',
} as const

export const STORE_URLS = {
  ios: 'https://apps.apple.com/app/id000000000',
  android: 'https://play.google.com/store/apps/details?id=com.flohpay.app',
  website: 'https://www.tellurion.de',
} as const
