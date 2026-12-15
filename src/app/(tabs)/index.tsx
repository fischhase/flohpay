import { useState } from 'react'
import {
  Image,
  Keyboard,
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

const wordmark = require('../../../assets/flohpay-wordmark.jpg')
const brandLogo = require('../../../assets/flohpay-brand-logo.png')

export default function SellScreen() {
  const insets = useSafeAreaInsets()
  const {
    settings,
    amount,
    setAmount,
    purpose,
    setPurpose,
    openQr,
    qrOpen,
    resetSale,
  } = useApp()
  const [pulse, setPulse] = useState(false)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const ready =
    isPlausibleIban(settings.iban) &&
    (settings.accountHolder.trim() || settings.sellerName.trim()) &&
    amountValue > 0

  const tryOpen = () => {
    Keyboard.dismiss()
    if (ready) openQr()
    else {
      setPulse(true)
      setTimeout(() => setPulse(false), 550)
    }
  }

  const onSideSwipe = () => {
    Keyboard.dismiss()
    resetSale()
  }

  const pan = Gesture.Pan()
    .enabled(!qrOpen)
    .onUpdate((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)
      if (absX > absY) {
        translateX.value = e.translationX
        translateY.value = 0
      } else if (e.translationY < 0) {
        translateY.value = e.translationY
        translateX.value = 0
      }
    })
    .onEnd((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)
      const up =
        (e.translationY < -72 && absY > absX) ||
        (e.velocityY < -650 && Math.abs(e.velocityY) > Math.abs(e.velocityX))
      const aside =
        (absX > 88 && absX > absY) ||
        (Math.abs(e.velocityX) > 700 && Math.abs(e.velocityX) > Math.abs(e.velocityY))

      if (up) {
        translateY.value = withSpring(0)
        translateX.value = withSpring(0)
        runOnJS(tryOpen)()
      } else if (aside) {
        translateX.value = withSpring(0)
        translateY.value = withSpring(0)
        runOnJS(onSideSwipe)()
      } else {
        translateX.value = withSpring(0)
        translateY.value = withSpring(0)
      }
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value * 0.4 },
      { translateY: translateY.value * 0.35 },
    ],
  }))

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.screen,
          { paddingTop: insets.top + 12, paddingBottom: 12 },
          animStyle,
        ]}
      >
        <View style={styles.hero}>
          <Image source={brandLogo} style={styles.brandMark} accessibilityIgnoresInvertColors />
          <Image
            source={wordmark}
            style={styles.wordmark}
            resizeMode="contain"
            accessibilityLabel="FlohPay"
          />
        </View>

        {settings.isDemoData ? (
          <View style={styles.demoBanner}>
            <Text style={styles.demoText}>
              Beispieldaten aktiv — bitte in den Einstellungen ersetzen.
            </Text>
          </View>
        ) : null}

        <View style={styles.fields}>
          <TextInput
            style={styles.amount}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0,00 €"
            placeholderTextColor="rgba(11,58,79,0.35)"
            accessibilityLabel="Betrag in Euro"
          />

          <View style={styles.purposeBox}>
            <Text style={styles.purposeLabel}>Verwendungszweck</Text>
            <TextInput
              style={styles.purposeInput}
              value={purpose}
              onChangeText={setPurpose}
              maxLength={140}
              multiline
              placeholder="…"
              placeholderTextColor="rgba(11,58,79,0.3)"
              accessibilityLabel="Verwendungszweck"
            />
          </View>
        </View>

        <Text style={[styles.hint, pulse && styles.hintPulse]}>
          {ready
            ? 'Nach oben wischen → QR · Seitlich → nächster Verkauf'
            : 'IBAN & Betrag setzen, dann nach oben wischen'}
        </Text>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginBottom: 10,
    backgroundColor: BRAND.cerulean,
  },
  wordmark: {
    width: '100%',
    maxWidth: 300,
    height: 88,
  },
  demoBanner: {
    marginBottom: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1,
    borderColor: BRAND.deep,
  },
  demoText: {
    color: BRAND.deep,
    fontFamily: 'Sora_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  fields: {
    gap: 14,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
  },
  amount: {
    minHeight: 56,
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: BRAND.white,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
    color: BRAND.deep,
    fontFamily: 'Sora_600SemiBold',
    fontSize: 28,
    textAlign: 'center',
  },
  purposeBox: {
    minHeight: 110,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: BRAND.white,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
  },
  purposeLabel: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 13,
    color: BRAND.deep,
    marginBottom: 4,
  },
  purposeInput: {
    flexGrow: 1,
    minHeight: 64,
    color: BRAND.deep,
    fontFamily: 'Sora_400Regular',
    fontSize: 16,
    textAlignVertical: 'top',
    padding: 0,
  },
  hint: {
    marginTop: 22,
    textAlign: 'center',
    color: BRAND.deep,
    opacity: 0.75,
    fontFamily: 'Sora_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  hintPulse: { opacity: 1, color: '#8B2E1F' },
})
