import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEYS } from '../types'

/** Total sales revenue tiers (EUR) that trigger a soft once-per-tier Alert. */
export const REVENUE_MILESTONES = [50, 200, 500] as const

export type RevenueMilestone = (typeof REVENUE_MILESTONES)[number]

export type MilestoneDismissed = Partial<Record<RevenueMilestone, boolean>>

export function totalSalesRevenue(sales: { amount: number }[]): number {
  return sales.reduce((sum, s) => sum + (Number.isFinite(s.amount) ? s.amount : 0), 0)
}

/** Lowest undismissed tier the total has crossed, or null. */
export function nextMilestoneToShow(
  total: number,
  dismissed: MilestoneDismissed,
): RevenueMilestone | null {
  for (const tier of REVENUE_MILESTONES) {
    if (total >= tier && !dismissed[tier]) return tier
  }
  return null
}

export async function loadMilestoneDismissed(): Promise<MilestoneDismissed> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.milestones)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as MilestoneDismissed
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export async function saveMilestoneDismissed(flags: MilestoneDismissed): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(flags))
}

export async function resetMilestoneDismissed(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.milestones)
}

export function milestoneAlertCopy(tier: RevenueMilestone): { title: string; message: string } {
  return {
    title: `${tier} € Umsatz`,
    message: `Glückwunsch — dein Kassenbuch hat insgesamt ${tier} € erreicht. Weiter so am Stand! Du kannst FlohPay über „Unterstützen“ oder die Benachrichtigung mit einer Spende danken.`,
  }
}
