import { useEffect, useRef } from 'react'
import { Linking } from 'react-native'
import * as Notifications from 'expo-notifications'
import { openDonateFlow } from '../lib/donateActions'
import {
  DONATE_ACTION,
  DONATE_DEEP_LINK,
  isDonateNotificationData,
} from '../lib/milestoneNotify'

function shouldOpenDonateFromResponse(
  response: Notifications.NotificationResponse,
): boolean {
  if (response.actionIdentifier === DONATE_ACTION) return true
  if (response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
    return isDonateNotificationData(response.notification.request.content.data)
  }
  return isDonateNotificationData(response.notification.request.content.data)
}

function urlIsDonate(url: string | null): boolean {
  if (!url) return false
  return (
    url === DONATE_DEEP_LINK ||
    url.startsWith(`${DONATE_DEEP_LINK}`) ||
    url.includes('donate=1') ||
    /flohpay:\/\/donate/i.test(url)
  )
}

/**
 * Notification tap / „Unterstützen“ action → same donate flow as Hilfe Spenden buttons.
 * Also handles flohpay://donate deep links.
 */
export function DonateNotificationBridge() {
  const handledIds = useRef(new Set<string>())

  useEffect(() => {
    const openOnce = (key: string) => {
      if (handledIds.current.has(key)) return
      handledIds.current.add(key)
      openDonateFlow()
    }

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      try {
        if (!shouldOpenDonateFromResponse(response)) return
        const id =
          response.notification.request.identifier ||
          `${response.notification.date}-${response.actionIdentifier}`
        openOnce(`notif:${id}`)
      } catch {
        // ignore
      }
    })

    void Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (!response) return
        if (!shouldOpenDonateFromResponse(response)) return
        const id =
          response.notification.request.identifier ||
          `${response.notification.date}-last`
        openOnce(`last:${id}`)
        void Notifications.clearLastNotificationResponseAsync()
      })
      .catch(() => undefined)

    const onUrl = ({ url }: { url: string }) => {
      if (urlIsDonate(url)) openOnce(`url:${url}`)
    }
    const linkSub = Linking.addEventListener('url', onUrl)
    void Linking.getInitialURL()
      .then((url) => {
        if (urlIsDonate(url ?? null)) openOnce(`initial:${url}`)
      })
      .catch(() => undefined)

    return () => {
      sub.remove()
      linkSub.remove()
    }
  }, [])

  return null
}
