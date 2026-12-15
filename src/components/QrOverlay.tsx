import { useEffect, useState } from 'react'
import {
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
import { BrandSkyBackground } from './BrandSkyBackground'
import { GestureHintOverlay } from './GestureHintOverlay'
import { SepaQrCode } from './SepaQrCode'

const brandLogo = require('../../assets/flohpay-brand-logo.png')

/** Approximate tab bar content height (icons + padding); safe area added separately. */
const TAB_BAR_CONTENT = 62
/** Same as Sell screen — logo 80px from top edge, centered. */
const LOGO_TOP = 80
const LOGO_SIZE = 44

/**
 * Design-canvas Y values from Martin (large artboard, ~3000px vertical span,
 * origin near vertical center). Used to place name; purpose/QR/amount follow
 * mockup stack order under the logo (buyer-facing, no extra wrapper flip).
 */
const DESIGN_SPAN = 3000
const DESIGN_NAME_Y = 1498

export function QrOverlay() {
  const { settings, amount, purpose, qrOpen, closeQr } = useApp()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const [hintVisible, setHintVisible] = useState(false)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const logoRotation = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const name = beneficiaryName(settings)
  const tabBarHeight = TAB_BAR_CONTENT + Math.max(insets.bottom, 8)
  const contentHeight = height - tabBarHeight

  const showHint = () => setHintVisible(true)
  const hideHint = () => setHintVisible(false)

  useEffect(() => {
    if (!qrOpen) {
      logoRotation.value = 0
      translateX.value = 0
      translateY.value = 0
      setHintVisible(false)
      return
    }
    translateX.value = 0
    translateY.value = 0
    logoRotation.value = 0
    logoRotation.value = withTiming(180, { duration: 420 })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- logo spin + reset on open
  }, [qrOpen])

  const finishSale = () => closeQr(true)
  const cancel = () => closeQr(false)

  const pan = Gesture.Pan()
    .onBegin(() => {
      runOnJS(showHint)()
    })
    .onUpdate((e) => {
      const absX = Math.abs(e.translationX)
      const absY = Math.abs(e.translationY)
      if (absX >= absY) {
        translateX.value = e.translationX
        translateY.value = 0
      } else if (e.translationY > 0) {
        translateY.value = e.translationY
        translateX.value = 0
      } else if (e.translationY < 0) {
        // Allow upward drag feedback; swipe-up also closes as Abschließen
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
      const up =
        (e.translationY < -72 && absY > absX) ||
        (e.velocityY < -650 && Math.abs(e.velocityY) > Math.abs(e.velocityX))

      if (aside || up) {
        // Side swipe (existing) or up (matches ↑ Abschließen hint) → log sale
        const dir =
          aside
            ? e.translationX === 0
              ? e.velocityX >= 0
                ? 1
                : -1
              : Math.sign(e.translationX)
            : 0
        if (aside) {
          translateX.value = withTiming(dir * (width + 40), { duration: 220 }, () => {
            runOnJS(finishSale)()
          })
        } else {
          translateY.value = withTiming(-420, { duration: 220 }, () => {
            runOnJS(finishSale)()
          })
        }
      } else if (down) {
        translateY.value = withTiming(420, { duration: 220 }, () => {
          runOnJS(cancel)()
        })
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 180 })
        translateY.value = withSpring(0, { damping: 18, stiffness: 180 })
      }
    })
    .onFinalize(() => {
      runOnJS(hideHint)()
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }))

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${logoRotation.value}deg` }],
  }))

  if (!qrOpen) return null

  // Mockup stack under logo (seller view, already buyer-facing / upside-down).
  const stackTop = LOGO_TOP + LOGO_SIZE + 28
  const qrSize = Math.min(240, width * 0.62)
  const purposeTop = stackTop
  const qrTop = purposeTop + 52
  const amountTop = qrTop + qrSize + 36
  // Martin +1498 on ~3000 design span → lower content area
  const nameTop = Math.min(
    contentHeight - 48,
    Math.max(amountTop + 48, contentHeight / 2 + (DESIGN_NAME_Y / DESIGN_SPAN) * contentHeight),
  )

  return (
    <View style={[styles.layer, { bottom: tabBarHeight }]} pointerEvents="box-none">
      <BrandSkyBackground style={StyleSheet.absoluteFill}>
        <GestureDetector gesture={pan}>
          <Animated.View entering={FadeIn.duration(220)} style={[styles.panel, animStyle]}>
            <Animated.Image
              source={brandLogo}
              style={[styles.logo, logoStyle]}
              accessibilityIgnoresInvertColors
            />

            {/*
              Mockup is already drawn rotated for the buyer — do NOT wrap the
              whole tree in an extra 180°. Flip each block around its center.
            */}
            <View style={[styles.flipped, { top: purposeTop, width }]}>
              <Text style={styles.purposeLabel}>Verwendungszweck</Text>
              {purpose.trim() ? (
                <Text style={styles.purposeValue}>{purpose.trim()}</Text>
              ) : null}
            </View>

            <View style={[styles.flipped, styles.qrWrap, { top: qrTop, width }]}>
              <View style={styles.qrFrame}>
                <SepaQrCode
                  settings={settings}
                  amount={amountValue}
                  purpose={purpose}
                  size={qrSize}
                />
              </View>
            </View>

            <View style={[styles.flipped, { top: amountTop, width }]}>
              <Text style={styles.amount}>{formatEuro(amountValue)}</Text>
            </View>

            <View style={[styles.flipped, { top: nameTop, width }]}>
              <Text style={styles.name}>{name}</Text>
            </View>

            <GestureHintOverlay
              visible={hintVisible}
              hints={[
                { direction: 'up', label: 'Abschließen' },
                { direction: 'down', label: 'Abbrechen' },
              ]}
            />
          </Animated.View>
        </GestureDetector>
      </BrandSkyBackground>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
  },
  panel: {
    flex: 1,
  },
  logo: {
    position: 'absolute',
    top: LOGO_TOP,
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
  flipped: {
    position: 'absolute',
    left: 0,
    alignItems: 'center',
    transform: [{ rotate: '180deg' }],
  },
  qrWrap: {
    alignItems: 'center',
  },
  qrFrame: {
    padding: 12,
    backgroundColor: BRAND.white,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
  },
  purposeLabel: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 15,
    color: BRAND.deep,
    textAlign: 'center',
  },
  purposeValue: {
    marginTop: 4,
    fontFamily: 'Sora_400Regular',
    fontSize: 13,
    color: BRAND.deep,
    opacity: 0.8,
    textAlign: 'center',
    maxWidth: 280,
  },
  amount: {
    fontFamily: 'Sora_700Bold',
    fontSize: 32,
    color: BRAND.deep,
    textAlign: 'center',
  },
  name: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 20,
    color: BRAND.deep,
    textAlign: 'center',
  },
})
