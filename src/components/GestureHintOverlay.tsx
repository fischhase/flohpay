import { Image, StyleSheet } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'

const overlayCodeErstellen = require('../../assets/flohpay-overlay-code-erstellen.png')
const overlayAbschliessen = require('../../assets/flohpay-overlay-abschliessen.png')
const overlayAbbrechen = require('../../assets/flohpay-overlay-abbrechen.png')

type Props = {
  visible: boolean
  /** Sell: Code erstellen PNG. QR: Abschließen + Abbrechen PNGs stacked. */
  variant: 'sell' | 'qr'
}

export function GestureHintOverlay({ visible, variant }: Props) {
  if (!visible) return null

  if (variant === 'sell') {
    return (
      <Animated.View
        entering={FadeIn.duration(180)}
        exiting={FadeOut.duration(120)}
        style={styles.layer}
        pointerEvents="none"
      >
        <Image
          source={overlayCodeErstellen}
          style={styles.full}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      </Animated.View>
    )
  }

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(120)}
      style={styles.layer}
      pointerEvents="none"
    >
      <Image
        source={overlayAbschliessen}
        style={styles.full}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <Image
        source={overlayAbbrechen}
        style={styles.full}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 80,
  },
  full: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
})
