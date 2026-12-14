import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  DEMO_SETTINGS,
  STORAGE_KEYS,
  type Sale,
  type Settings,
} from '../types'

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings)
    if (!raw) return { ...DEMO_SETTINGS, theme: { ...DEMO_SETTINGS.theme } }
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      ...DEMO_SETTINGS,
      ...parsed,
      theme: { ...DEMO_SETTINGS.theme, ...(parsed.theme ?? {}) },
    }
  } catch {
    return { ...DEMO_SETTINGS, theme: { ...DEMO_SETTINGS.theme } }
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings))
}

export async function loadSales(): Promise<Sale[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.sales)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function saveSales(sales: Sale[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales))
}

export function createSale(amount: number, purpose: string): Sale {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    amount,
    purpose,
    timestamp: new Date().toISOString(),
  }
}
