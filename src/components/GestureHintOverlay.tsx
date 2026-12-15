import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { BRAND } from '../types'

type Hint = {
  direction: 'up' | 'down'
  label: string
}

type Props = {
  visible: boolean
  hints: Hint[]
}

export function GestureHintOverlay({ visible, hints }: Props) {
  if (!visible) return null

  return (
    <Animated.View
      entering={FadeIn.duration(120)}
      exiting={FadeOut.duration(100)}
      style={styles.layer}
      pointerEvents="none"
    >
      <View style={styles.card}>
        {hints.map((hint) => (
          <View key={`${hint.direction}-${hint.label}`} style={styles.row}>
            <Text style={styles.arrow}>{hint.direction === 'up' ? '↑' : '↓'}</Text>
            <Text style={styles.label}>{hint.label}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,58,79,0.28)',
  },
  card: {
    minWidth: 200,
    paddingVertical: 18,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 1.5,
    borderColor: BRAND.deep,
    gap: 14,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  arrow: {
    fontSize: 28,
    lineHeight: 32,
    color: BRAND.deep,
    fontFamily: 'Sora_700Bold',
    width: 28,
    textAlign: 'center',
  },
  label: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 18,
    color: BRAND.deep,
  },
})
