import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, {
  FadeIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../context/AppContext'
import { beneficiaryName } from '../lib/beneficiary'
import { formatEuro, parseAmountInput } from '../lib/money'
import { BRAND } from '../types'
import { SepaQrCode } from './SepaQrCode'

const brandLogo = require('../../assets/flohpay-brand-logo.png')

/** Approximate tab bar content height (icons + padding); safe area added separately. */
const TAB_BAR_CONTENT = 62

export function QrOverlay() {
  const { settings, amount, purpose, qrOpen, closeQr } = useApp()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const name = beneficiaryName(settings)
  const tabBarHeight = TAB_BAR_CONTENT + Math.max(insets.bottom, 8)

  const finishSale = () => closeQr(true)
  const cancel = () => closeQr(false)

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)
      if (absX >= absY) {
        translateX.value = e.translationX
        translateY.value = 0
      } else if (e.translationY > 0) {
        translateY.value = e.translationY
        translateX.value = 0
      }
    })
    .onEnd((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)
      const aside =
        (absX > 90 && absX > absY) ||
        (Math.abs(e.velocityX) > 700 && Math.abs(e.velocityX) > Math.abs(e.velocityY))
      const down =
        (e.translationY > 110 && absY > absX) ||
        (e.velocityY > 800 && Math.abs(e.velocityY) > Math.abs(e.velocityX))

      if (aside) {
        const dir = e.translationX === 0 ? (e.velocityX >= 0 ? 1 : -1) : Math.sign(e.translationX)
        translateX.value = withTiming(dir * (width + 40), { duration: 220 }, () => {
          runOnJS(finishSale)()
        })
      } else if (down) {
        translateY.value = withTiming(420, { duration: 220 }, () => {
          runOnJS(cancel)()
        })
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 180 })
        translateY.value = withSpring(0, { damping: 18, stiffness: 180 })
      }
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }))

  if (!qrOpen) return null

  return (
    <View style={[styles.layer, { bottom: tabBarHeight }]} pointerEvents="box-none">
      <GestureDetector gesture={pan}>
        <Animated.View entering={FadeIn.duration(220)} style={[styles.panel, animStyle]}>
          {/* Buyer-facing block: rotated 180°; seller reads it upside-down across the table. */}
          <View style={styles.buyerFacing}>
            <Image source={brandLogo} style={styles.logo} accessibilityIgnoresInvertColors />
            <Text style={styles.purposeLabel}>Verwendungszweck</Text>
            {purpose.trim() ? <Text style={styles.purposeValue}>{purpose.trim()}</Text> : null}

            <View style={styles.qrFrame}>
              <SepaQrCode settings={settings} amount={amountValue} purpose={purpose} size={240} />
            </View>

            <Text style={styles.amount}>{formatEuro(amountValue)}</Text>
            <Text style={styles.name}>{name}</Text>
          </View>

          <Pressable
            style={styles.cancelHit}
            onPress={cancel}
            accessibilityRole="button"
            accessibilityLabel="QR abbrechen"
          >
            <Text style={styles.cancelText}>Abbrechen</Text>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    backgroundColor: BRAND.sky,
  },
  panel: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    justifyContent: 'center',
  },
  buyerFacing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '180deg' }],
    gap: 8,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 4,
    backgroundColor: BRAND.cerulean,
    borderWidth: 2,
    borderColor: BRAND.white,
  },
  purposeLabel: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 15,
    color: BRAND.deep,
  },
  purposeValue: {
    fontFamily: 'Sora_400Regular',
    fontSize: 13,
    color: BRAND.deep,
    opacity: 0.8,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 4,
  },
  qrFrame: {
    marginVertical: 10,
    padding: 12,
    backgroundColor: BRAND.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
  },
  amount: {
    marginTop: 8,
    fontFamily: 'Sora_700Bold',
    fontSize: 32,
    color: BRAND.deep,
  },
  name: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 20,
    color: BRAND.deep,
  },
  cancelHit: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  cancelText: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 13,
    color: BRAND.deep,
    opacity: 0.55,
  },
})
