import { useEffect } from 'react'
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../context/AppContext'
import { formatEuro, parseAmountInput } from '../lib/money'
import { BRAND } from '../types'
import { SepaQrCode } from './SepaQrCode'

export function QrOverlay() {
  const { settings, amount, purpose, qrOpen, closeQr } = useApp()
  const insets = useSafeAreaInsets()
  const translateX = useSharedValue(0)
  const opacity = useSharedValue(0)

  useEffect(() => {
    if (qrOpen) {
      translateX.value = 80
      opacity.value = 0
      translateX.value = withSpring(0, { damping: 18, stiffness: 160 })
      opacity.value = withTiming(1, { duration: 220 })
    }
  }, [qrOpen, opacity, translateX])

  const amountValue = parseAmountInput(amount) ?? 0
  const name = settings.sellerName.trim() || 'FlohPay'

  const finishSale = () => closeQr(true)
  const cancel = () => closeQr(false)

  const pan = Gesture.Pan()
    .activeOffsetX(20)
    .failOffsetY([-24, 24])
    .onUpdate((e) => {
      if (e.translationX > 0) translateX.value = e.translationX
    })
    .onEnd((e) => {
      if (e.translationX > 90 || e.velocityX > 700) {
        translateX.value = withTiming(420, { duration: 220 }, () => {
          runOnJS(finishSale)()
        })
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 180 })
      }
    })

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }))

  if (!qrOpen) return null

  return (
    <View style={[styles.layer, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.panel, animStyle]}>
          <View style={styles.sellerRow}>
            <View style={styles.avatar}>
              {settings.avatarUri ? (
                <Image source={{ uri: settings.avatarUri }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarText}>{initials(name)}</Text>
              )}
            </View>
            <View>
              <Text style={styles.sellerName}>{name}</Text>
              <Text style={styles.sellerMeta}>{formatEuro(amountValue)}</Text>
            </View>
          </View>

          <View style={styles.qrWrap}>
            <SepaQrCode settings={settings} amount={amountValue} purpose={purpose} size={268} />
            <Text style={styles.purpose}>{purpose || '—'}</Text>
          </View>

          <Text style={styles.hint}>Nach rechts wischen → Verkauf speichern</Text>
          <View style={styles.actions}>
            <Pressable style={styles.ghost} onPress={cancel} accessibilityRole="button">
              <Text style={styles.ghostText}>Abbrechen</Text>
            </Pressable>
            <Pressable style={styles.primary} onPress={finishSale} accessibilityRole="button">
              <Text style={styles.primaryText}>Verkauf speichern</Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'FP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    backgroundColor: BRAND.deep,
    paddingHorizontal: 18,
  },
  panel: { flex: 1 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(62,177,229,0.25)',
    borderWidth: 2,
    borderColor: BRAND.cerulean,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { color: BRAND.cerulean, fontWeight: '700', fontSize: 18 },
  sellerName: {
    fontFamily: 'Fraunces_700Bold',
    fontSize: 24,
    color: BRAND.white,
  },
  sellerMeta: {
    marginTop: 2,
    color: BRAND.cerulean,
    fontFamily: 'Sora_600SemiBold',
    fontSize: 16,
  },
  qrWrap: { alignItems: 'center', gap: 14, paddingVertical: 12 },
  purpose: {
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'Sora_400Regular',
    fontSize: 15,
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.72)',
    fontFamily: 'Sora_400Regular',
    marginTop: 'auto',
    marginBottom: 10,
  },
  actions: { flexDirection: 'row', gap: 10 },
  ghost: {
    flex: 1,
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: { color: BRAND.white, fontFamily: 'Sora_600SemiBold' },
  primary: {
    flex: 1.2,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: BRAND.cerulean,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: BRAND.deep, fontFamily: 'Sora_600SemiBold' },
})
