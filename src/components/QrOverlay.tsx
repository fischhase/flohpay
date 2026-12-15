import { useEffect, useRef, useState } from 'react'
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
import { HOLD_HINT_MS } from '../lib/holdHint'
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
const LOGO_SIZE = 48

export function QrOverlay() {
  const { settings, amount, purpose, qrOpen, closeQr } = useApp()
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const [hintVisible, setHintVisible] = useState(false)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const logoRotation = useSharedValue(0)

  const amountValue = parseAmountInput(amount) ?? 0
  const name = beneficiaryName(settings)
  const tabBarHeight = TAB_BAR_CONTENT + Math.max(insets.bottom, 8)
  const contentHeight = height - tabBarHeight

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

  useEffect(() => {
    if (!qrOpen) {
      logoRotation.value = 0
      translateX.value = 0
      translateY.value = 0
      endHold()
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
      runOnJS(startHold)()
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
      runOnJS(endHold)()
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }))

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${logoRotation.value}deg` }],
  }))

  if (!qrOpen) return null

  // Proportions tuned to flohpay-screen-qr.png (buyer-facing / upside-down to seller).
  const qrSize = Math.min(Math.round(width * 0.68), Math.round(contentHeight * 0.38))
  const stackPadTop = LOGO_TOP + LOGO_SIZE + 20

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
              Stack matches design mock order from physical top: purpose → QR →
              amount → name. Each block is rotated 180° (mock already drawn
              buyer-facing; no extra tree-level flip).
            */}
            <View style={[styles.stack, { paddingTop: stackPadTop, width }]}>
              {purpose.trim() ? (
                <View style={styles.flipped}>
                  <Text style={styles.purposeValue}>{purpose.trim()}</Text>
                </View>
              ) : (
                <View style={styles.purposeSpacer} />
              )}

              <View style={[styles.flipped, styles.qrWrap]}>
                <View style={styles.qrFrame}>
                  <SepaQrCode
                    settings={settings}
                    amount={amountValue}
                    purpose={purpose}
                    size={qrSize}
                  />
                </View>
              </View>

              <View style={styles.flipped}>
                <Text style={styles.amount}>{formatEuro(amountValue)}</Text>
              </View>

              <View style={styles.flipped}>
                <Text style={styles.name}>{name}</Text>
              </View>
            </View>

            <GestureHintOverlay visible={hintVisible} variant="qr" />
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
  stack: {
    flex: 1,
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  flipped: {
    alignItems: 'center',
    transform: [{ rotate: '180deg' }],
  },
  purposeSpacer: { height: 20 },
  qrWrap: {
    alignItems: 'center',
    marginVertical: 4,
  },
  qrFrame: {
    padding: 14,
    backgroundColor: BRAND.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
  },
  purposeValue: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 17,
    color: BRAND.deep,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 22,
  },
  amount: {
    fontFamily: 'Sora_700Bold',
    fontSize: 36,
    color: BRAND.deep,
    textAlign: 'center',
    marginTop: 2,
  },
  name: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 22,
    color: BRAND.deep,
    textAlign: 'center',
    marginTop: 2,
  },
})
