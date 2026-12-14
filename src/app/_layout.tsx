import 'react-native-gesture-handler'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  Fraunces_500Medium,
  Fraunces_700Bold,
  useFonts as useFraunces,
} from '@expo-google-fonts/fraunces'
import {
  Sora_400Regular,
  Sora_600SemiBold,
  Sora_700Bold,
  useFonts as useSora,
} from '@expo-google-fonts/sora'
import * as SplashScreen from 'expo-splash-screen'
import { AppProvider, useApp } from '../context/AppContext'
import { QrOverlay } from '../components/QrOverlay'
import { ThemedBackground } from '../components/ThemedBackground'
import { BRAND } from '../types'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

function RootInner() {
  const { ready, qrOpen } = useApp()
  const [frauncesLoaded] = useFraunces({ Fraunces_500Medium, Fraunces_700Bold })
  const [soraLoaded] = useSora({ Sora_400Regular, Sora_600SemiBold, Sora_700Bold })
  const fontsReady = frauncesLoaded && soraLoaded

  useEffect(() => {
    if (ready && fontsReady) {
      SplashScreen.hideAsync().catch(() => undefined)
    }
  }, [ready, fontsReady])

  if (!ready || !fontsReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: BRAND.cerulean,
        }}
      >
        <ActivityIndicator color={BRAND.white} size="large" />
      </View>
    )
  }

  return (
    <ThemedBackground>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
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
