import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import { parseAmountInput } from '../../lib/money'
import { isPlausibleIban } from '../../lib/sepa'
import { BRAND } from '../../types'

export default function SellScreen() {
  const insets = useSafeAreaInsets()
  const { settings, amount, setAmount, purpose, setPurpose, openQr, qrOpen } = useApp()
  const [pulse, setPulse] = useState(false)
  const translateX = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const ready =
    isPlausibleIban(settings.iban) &&
    (settings.accountHolder.trim() || settings.sellerName.trim()) &&
    amountValue > 0

  const tryOpen = () => {
    if (ready) openQr()
    else {
      setPulse(true)
      setTimeout(() => setPulse(false), 550)
    }
  }

  const pan = Gesture.Pan()
    .enabled(!qrOpen)
    .activeOffsetX([-20, 20])
    .failOffsetY([-24, 24])
    .onUpdate((e) => {
      if (e.translationX < 0) translateX.value = e.translationX
    })
    .onEnd((e) => {
      if (e.translationX < -80 || e.velocityX < -700) {
        translateX.value = withSpring(0)
        runOnJS(tryOpen)()
      } else {
        translateX.value = withSpring(0)
      }
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value * 0.35 }],
  }))

  return (
    <GestureDetector gesture={pan}>
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={animStyle}>
          <Text style={styles.brand}>FlohPay</Text>
          <Text style={styles.headline}>Betrag tippen, wischen, kassieren.</Text>
          <Text style={styles.sub}>
            Wische nach links zum Käufer — der SEPA-QR öffnet sich.
          </Text>

          {settings.isDemoData ? (
            <View style={styles.demoBanner}>
              <Text style={styles.demoText}>
                Beispieldaten aktiv — bitte in den Einstellungen durch deine echten Daten ersetzen.
              </Text>
            </View>
          ) : null}

          <Text style={styles.label}>Betrag (EUR)</Text>
          <TextInput
            style={styles.amount}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0,00"
            placeholderTextColor="rgba(255,255,255,0.35)"
            accessibilityLabel="Betrag in Euro"
          />

          <Text style={styles.label}>Verwendungszweck</Text>
          <TextInput
            style={styles.input}
            value={purpose}
            onChangeText={setPurpose}
            maxLength={140}
            placeholder="Verwendungszweck"
            placeholderTextColor="rgba(255,255,255,0.35)"
          />

          <Text style={[styles.hint, pulse && styles.hintPulse]}>
            {ready
              ? 'Nach links wischen → QR zeigen'
              : 'IBAN & Betrag setzen, dann wischen'}
          </Text>

          <Pressable
            style={[styles.primary, !ready && styles.disabled]}
            disabled={!ready}
            onPress={tryOpen}
            accessibilityRole="button"
          >
            <Text style={styles.primaryText}>QR öffnen</Text>
          </Pressable>
        </Animated.View>
      </Animated.ScrollView>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingHorizontal: 20, maxWidth: 520, width: '100%', alignSelf: 'center' },
  brand: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 44,
    color: BRAND.white,
    letterSpacing: -1,
    marginBottom: 10,
  },
  headline: {
    fontFamily: 'Fraunces_500Medium',
    fontSize: 24,
    color: BRAND.white,
    maxWidth: 280,
    lineHeight: 30,
  },
  sub: {
    marginTop: 8,
    marginBottom: 18,
    fontFamily: 'Sora_400Regular',
    color: 'rgba(255,255,255,0.78)',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  demoBanner: {
    marginBottom: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  demoText: {
    color: BRAND.white,
    fontFamily: 'Sora_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    marginTop: 10,
    marginBottom: 6,
    fontFamily: 'Sora_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.7)',
  },
  amount: {
    minHeight: 64,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    color: BRAND.white,
    fontFamily: 'Fraunces_700Bold',
    fontSize: 34,
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    color: BRAND.white,
    fontFamily: 'Sora_400Regular',
    fontSize: 16,
  },
  hint: {
    marginTop: 22,
    marginBottom: 12,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'Sora_400Regular',
  },
  hintPulse: { color: '#FFD7CF' },
  primary: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: BRAND.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  primaryText: {
    color: BRAND.deep,
    fontFamily: 'Sora_700Bold',
    fontSize: 16,
  },
})
