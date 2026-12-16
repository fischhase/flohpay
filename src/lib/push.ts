import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { STORAGE_KEYS } from '../types'

/**
 * Expo push prep (no backend yet).
 *
 * Next steps for remote campaigns:
 * 1. Create an EAS project and set `extra.eas.projectId` in app.json
 * 2. Collect Expo push tokens (this helper) into a small backend / Expo dashboard list
 * 3. Send via Expo Push API (https://docs.expo.dev/push-notifications/sending-notifications/)
 * 4. Android remote push needs a development build (not Expo Go) from SDK 53+
 *
 * Expo Go on Android: channel / remote push APIs can NPE — always soft-fail.
 */

/** True in Expo Go (store client), where remote push/channel APIs are unsafe on Android. */
function isExpoGo(): boolean {
  return (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants.appOwnership === 'expo'
  )
}

let handlerConfigured = false

export function ensureNotificationHandler(): void {
  if (handlerConfigured) return
  handlerConfigured = true
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    })
  } catch {
    // Expo Go / missing native module — ignore
  }
}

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

/**
 * Ensure Android default channel exists. Soft-fails in Expo Go or if the
 * native NotificationManager is null (known Expo Go NPE).
 */
export async function ensureAndroidDefaultChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') return true
  if (isExpoGo()) return false
  try {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    })
    return true
  } catch {
    return false
  }
}

/** Request notification permission and store Expo push token locally when available. */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    ensureNotificationHandler()

    // Skip channel APIs until safe (dev/prod build). Expo Go Android NPEs here.
    await ensureAndroidDefaultChannel()

    const { status: existing } = await Notifications.getPermissionsAsync()
    let finalStatus = existing
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }
    if (finalStatus !== 'granted') return null

    // Remote token: not available / unreliable in Expo Go on Android (SDK 53+)
    if (isExpoGo() && Platform.OS === 'android') return null

    const projectId =
      Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId
    if (!projectId || typeof projectId !== 'string') {
      // No EAS projectId yet — permission may still be granted; token deferred.
      return null
    }

    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data
    await storeExpoPushToken(token)
    return token
  } catch {
    return null
  }
}
