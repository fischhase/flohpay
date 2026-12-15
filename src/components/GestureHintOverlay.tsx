import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Path } from 'react-native-svg'

type Props = {
  visible: boolean
  /** Sell: green top + Code erstellen. QR: green→sky→red zones with Abschließen/Abbrechen. */
  variant: 'sell' | 'qr'
}

export function GestureHintOverlay({ visible, variant }: Props) {
  if (!visible) return null

  if (variant === 'sell') {
    return (
      <Animated.View
        entering={FadeIn.duration(140)}
        exiting={FadeOut.duration(100)}
        style={styles.layer}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['#5CBF4A', 'rgba(143,214,122,0.85)', 'rgba(168,209,231,0.25)', 'transparent']}
          locations={[0, 0.28, 0.55, 0.85]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.topZone}>
          <ChevronUp />
          <Text style={styles.upLabel}>Code erstellen</Text>
        </View>
      </Animated.View>
    )
  }

  return (
    <Animated.View
      entering={FadeIn.duration(140)}
      exiting={FadeOut.duration(100)}
      style={styles.layer}
      pointerEvents="none"
    >
      {/* Green (top / Abschließen) → sky → red (bottom / Abbrechen); center stays see-through */}
      <LinearGradient
        colors={[
          '#43A047',
          'rgba(102,187,106,0.9)',
          'rgba(168,209,231,0.35)',
          'rgba(229,115,115,0.85)',
          '#C62828',
        ]}
        locations={[0, 0.2, 0.5, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topZone}>
        <ChevronUp />
        <Text style={styles.upLabel}>Abschließen</Text>
      </View>

      <View style={styles.bottomZone}>
        <Text style={styles.downLabel}>Abbrechen</Text>
        <ChevronDown />
      </View>
    </Animated.View>
  )
}

/** Soft filled chevron matching the overlay mock. */
function ChevronUp() {
  return (
    <Svg width={140} height={72} viewBox="0 0 140 72">
      <Path
        d="M70 8 L128 64 L98 64 L70 36 L42 64 L12 64 Z"
        fill="rgba(200,240,190,0.95)"
      />
    </Svg>
  )
}

function ChevronDown() {
  return (
    <Svg width={140} height={72} viewBox="0 0 140 72">
      <Path
        d="M70 64 L128 8 L98 8 L70 36 L42 8 L12 8 Z"
        fill="rgba(180,220,240,0.92)"
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 80,
  },
  topZone: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bottomZone: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  upLabel: {
    marginTop: -40,
    fontFamily: 'Sora_700Bold',
    fontSize: 22,
    color: '#1B5E20',
    textAlign: 'center',
  },
  downLabel: {
    marginBottom: -40,
    fontFamily: 'Sora_700Bold',
    fontSize: 22,
    color: '#B71C1C',
    textAlign: 'center',
    zIndex: 1,
  },
})
