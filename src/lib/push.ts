import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { STORAGE_KEYS } from '../types'

/**
 * Expo push prep (no backend yet).
 *
 * Next steps for remote campaigns:
 * 1. Create an EAS project and set `extra.eas.projectId` in app.json
 * 2. Collect Expo push tokens (this helper) into a small backend / Expo dashboard list
 * 3. Send via Expo Push API (https://docs.expo.dev/push-notifications/sending-notifications/)
 * 4. Android needs a development build (not Expo Go) for remote push from SDK 53+
 */

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export async function loadStoredExpoPushToken(): Promise<string | null> {
  try {
    return (await AsyncStorage.getItem(STORAGE_KEYS.expoPushToken)) ?? null
  } catch {
    return null
  }
}

async function storeExpoPushToken(token: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.expoPushToken, token)
}

/** Request notification permission and store Expo push token locally when available. */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }

  const { status: existing } = await Notifications.getPermissionsAsync()
  let finalStatus = existing
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync()
    finalStatus = status
  }
  if (finalStatus !== 'granted') return null

  const projectId =
    Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId
  if (!projectId || typeof projectId !== 'string') {
    // No EAS projectId yet — permission is still granted; token deferred.
    return null
  }

  try {
    const token = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data
    await storeExpoPushToken(token)
    return token
  } catch {
    return null
  }
}
