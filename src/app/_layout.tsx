import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold'
import { SofiaSans_400Regular } from '@expo-google-fonts/sofia-sans/400Regular'
import { SofiaSans_500Medium } from '@expo-google-fonts/sofia-sans/500Medium'
import { SofiaSans_600SemiBold } from '@expo-google-fonts/sofia-sans/600SemiBold'
import { SofiaSans_700Bold } from '@expo-google-fonts/sofia-sans/700Bold'
import * as SplashScreen from 'expo-splash-screen'
import { AppProvider, useApp } from '../context/AppContext'
import { DonateNotificationBridge } from '../components/DonateNotificationBridge'
import { MilestoneAlerts } from '../components/MilestoneAlerts'
import { QrOverlay } from '../components/QrOverlay'
import { ThemedBackground } from '../components/ThemedBackground'
import { registerForPushNotificationsAsync } from '../lib/push'
import { BRAND } from '../types'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

function RootInner() {
  const { ready, qrOpen } = useApp()
  const [fontsReady] = useFonts({
    Fraunces_700Bold,
    SofiaSans_400Regular,
    SofiaSans_500Medium,
    SofiaSans_600SemiBold,
    SofiaSans_700Bold,
  })

  useEffect(() => {
    if (ready && fontsReady) {
      SplashScreen.hideAsync().catch(() => undefined)
    }
  }, [ready, fontsReady])

  useEffect(() => {
    if (!ready || !fontsReady) return
    void registerForPushNotificationsAsync()
  }, [ready, fontsReady])

  if (!ready || !fontsReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: BRAND.sky,
        }}
      >
        <ActivityIndicator color={BRAND.deep} size="large" />
      </View>
    )
  }

  return (
    <ThemedBackground>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <DonateNotificationBridge />
      <MilestoneAlerts />
      {qrOpen ? <QrOverlay /> : null}
    </ThemedBackground>
  )
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <RootInner />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
