import { useRef, useState } from 'react'
import {
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { BrandSkyBackground } from '../../components/BrandSkyBackground'
import { GestureHintOverlay } from '../../components/GestureHintOverlay'
import { useApp } from '../../context/AppContext'
import { HOLD_HINT_MS } from '../../lib/holdHint'
import { parseAmountInput } from '../../lib/money'
import { isPlausibleIban } from '../../lib/sepa'
import { Font } from '../../theme/fonts'
import { BRAND } from '../../types'

const wordmark = require('../../../assets/flohpay-wordmark.png')
const brandLogo = require('../../../assets/flohpay-brand-logo.png')

const LOGO_TOP = 80
const LOGO_SIZE = 44

export default function SellScreen() {
  const { width } = useWindowDimensions()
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
  const [hintVisible, setHintVisible] = useState(false)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const ready =
    isPlausibleIban(settings.iban) &&
    (settings.accountHolder.trim() || settings.sellerName.trim()) &&
    amountValue > 0

  const wordmarkWidth = width * 0.95
  const wordmarkHeight = wordmarkWidth * (580 / 932)

  const clearHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
  }

  const startHold = () => {
    clearHold()
    holdTimer.current = setTimeout(() => setHintVisible(true), HOLD_HINT_MS)
  }

  const endHold = () => {
    clearHold()
    setHintVisible(false)
  }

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
    .onBegin(() => {
      runOnJS(startHold)()
    })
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
    .onFinalize(() => {
      runOnJS(endHold)()
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value * 0.4 },
      { translateY: translateY.value * 0.35 },
    ],
  }))

  return (
    <BrandSkyBackground>
      {/* Brand logo fixed — does not move with swipe */}
      <Image
        source={brandLogo}
        style={styles.brandMark}
        accessibilityIgnoresInvertColors
      />

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.screen, animStyle]}>
          <View style={styles.body}>
            <Image
              source={wordmark}
              style={{ width: wordmarkWidth, height: wordmarkHeight, alignSelf: 'center' }}
              resizeMode="contain"
              accessibilityLabel="FlohPay"
            />

            {settings.isDemoData ? (
              <View style={styles.demoBanner}>
                <Text style={styles.demoText}>
                  Beispieldaten aktiv — bitte in den Einstellungen ersetzen.
                </Text>
              </View>
            ) : null}

            <View style={styles.fields}>
              <View style={styles.amountRow}>
                <TextInput
                  style={styles.amount}
                  value={amount}
                  onChangeText={(raw) =>
                    setAmount(raw.replace(/\s*€\s*/g, '').replace(/[^\d.,]/g, ''))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0,00"
                  placeholderTextColor="rgba(11,58,79,0.35)"
                  accessibilityLabel="Betrag in Euro"
                />
                <Text style={styles.amountEuro}>€</Text>
              </View>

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
              Betrag angeben und nach oben wischen
            </Text>
          </View>

          <GestureHintOverlay visible={hintVisible && !qrOpen} variant="sell" />
        </Animated.View>
      </GestureDetector>
    </BrandSkyBackground>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  brandMark: {
    position: 'absolute',
    top: LOGO_TOP,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -LOGO_SIZE / 2,
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    backgroundColor: BRAND.cerulean,
    borderWidth: 2,
    borderColor: BRAND.white,
    zIndex: 2,
  },
  body: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: LOGO_TOP + LOGO_SIZE + 16,
    paddingBottom: 16,
    justifyContent: 'center',
    gap: 18,
  },
  demoBanner: {
    marginHorizontal: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1,
    borderColor: BRAND.deep,
  },
  demoText: {
    color: BRAND.deep,
    fontFamily: Font.semiBold,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  fields: {
    gap: 14,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    paddingHorizontal: 18,
  },
  amountRow: {
    minHeight: 56,
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: BRAND.white,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  amount: {
    minWidth: 72,
    maxWidth: '78%',
    color: BRAND.deep,
    fontFamily: Font.semiBold,
    fontSize: 28,
    textAlign: 'right',
    paddingVertical: 10,
  },
  amountEuro: {
    fontFamily: Font.semiBold,
    fontSize: 28,
    color: BRAND.deep,
    lineHeight: 34,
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
    fontFamily: Font.semiBold,
    fontSize: 13,
    color: BRAND.deep,
    marginBottom: 4,
  },
  purposeInput: {
    flexGrow: 1,
    minHeight: 64,
    color: BRAND.deep,
    fontFamily: Font.regular,
    fontSize: 16,
    textAlignVertical: 'top',
    padding: 0,
  },
  hint: {
    marginTop: 8,
    textAlign: 'center',
    color: BRAND.deep,
    opacity: 0.75,
    fontFamily: Font.regular,
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 24,
  },
  hintPulse: { opacity: 1, color: '#8B2E1F' },
})
