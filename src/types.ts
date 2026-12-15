export type LogoMode = 'brand' | 'custom'

export interface ThemeSettings {
  backgroundColor: string
  accentColor: string
  backgroundImageUri: string | null
}

export interface Settings {
  sellerName: string
  iban: string
  accountHolder: string
  logoMode: LogoMode
  customLogoUri: string | null
  avatarUri: string | null
  purposeTemplate: string
  theme: ThemeSettings
  isDemoData: boolean
}

export interface Sale {
  id: string
  amount: number
  purpose: string
  timestamp: string
}

export const STORAGE_KEYS = {
  settings: 'flohpay.settings.v1',
  sales: 'flohpay.sales.v1',
  milestones: 'flohpay.milestones.v1',
  expoPushToken: 'flohpay.expoPushToken.v1',
} as const

export const BRAND = {
  cerulean: '#3EB1E5',
  /** Light-blue mockup background */
  sky: '#A8D1E7',
  deep: '#0B3A4F',
  mid: '#1677A0',
  soft: '#E8F7FC',
  white: '#FFFFFF',
  ink: '#0A2A38',
} as const

export const DEMO_SETTINGS: Settings = {
  sellerName: 'Beispiel Verkäuferin',
  iban: 'DE89 3704 0044 0532 0130 00',
  accountHolder: '',
  logoMode: 'brand',
  customLogoUri: null,
  avatarUri: null,
  purposeTemplate: 'Flohmarkt Beispiel',
  theme: {
    backgroundColor: BRAND.sky,
    accentColor: BRAND.deep,
    backgroundImageUri: null,
  },
  isDemoData: true,
}
