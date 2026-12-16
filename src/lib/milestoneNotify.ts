import * as Notifications from 'expo-notifications'
import type { RevenueMilestone } from './milestones'
import { ensureAndroidDefaultChannel, ensureNotificationHandler } from './push'

/** Payload / action id — notification tap opens App-unterstützen donate flow. */
export const DONATE_ACTION = 'donate'
export const DONATE_DEEP_LINK = 'flohpay://donate'
export const MILESTONE_CATEGORY = 'milestone-donate'

export type DonateNotificationData = {
  action: typeof DONATE_ACTION
  url: typeof DONATE_DEEP_LINK
  tier?: string
}

export function isDonateNotificationData(data: unknown): data is DonateNotificationData {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  return d.action === DONATE_ACTION || d.url === DONATE_DEEP_LINK
}

/**
 * Soft-schedule a local notification whose tap (or „Unterstützen“ action)
 * should open the donate Share/Clipboard flow. Never throws.
 */
export async function scheduleMilestoneDonateNotification(opts: {
  tier: RevenueMilestone
  title: string
  body: string
}): Promise<void> {
  try {
    ensureNotificationHandler()
    await ensureAndroidDefaultChannel()

    try {
      await Notifications.setNotificationCategoryAsync(MILESTONE_CATEGORY, [
        {
          identifier: DONATE_ACTION,
          buttonTitle: 'Unterstützen',
          options: { opensAppToForeground: true },
        },
      ])
    } catch {
      // categories unsupported (e.g. some Expo Go paths)
    }

    const data: DonateNotificationData = {
      action: DONATE_ACTION,
      url: DONATE_DEEP_LINK,
      tier: String(opts.tier),
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: opts.title,
        body: `${opts.body} Tippe, um FlohPay zu unterstützen.`,
        data,
        categoryIdentifier: MILESTONE_CATEGORY,
      },
      trigger: null,
    })
  } catch {
    // Expo Go / missing channel — in-app Alert still covers the milestone
  }
}
