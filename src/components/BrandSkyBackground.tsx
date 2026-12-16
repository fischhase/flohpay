import { StyleSheet, View, type ViewProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { BRAND } from '../types'

/** Shared light-blue brand gradient for Sell + QR. */
export function BrandSkyBackground({ children, style, ...rest }: ViewProps) {
  return (
    <View style={[styles.fill, style]} {...rest}>
      <LinearGradient
        colors={[BRAND.sky, shade(BRAND.sky, 0.08), shade(BRAND.sky, -0.06)]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  )
}

function shade(hex: string, amount: number): string {
  const cleaned = hex.replace('#', '')
  if (cleaned.length !== 6) return hex
  const num = parseInt(cleaned, 16)
  let r = (num >> 16) & 0xff
  let g = (num >> 8) & 0xff
  let b = num & 0xff
  const t = amount < 0 ? 0 : 255
  const p = Math.abs(amount)
  r = Math.round((t - r) * p + r)
  g = Math.round((t - g) * p + g)
  b = Math.round((t - b) * p + b)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
})
