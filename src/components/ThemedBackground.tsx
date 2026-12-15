import { ImageBackground, StyleSheet, View, type ViewProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useApp } from '../context/AppContext'
import { BRAND } from '../types'

export function ThemedBackground({ children, style, ...rest }: ViewProps) {
  const { settings } = useApp()
  const bg = settings.theme.backgroundColor || BRAND.sky
  const image = settings.theme.backgroundImageUri
  const light = isLightColor(bg)

  const content = (
    <View style={[styles.fill, style]} {...rest}>
      <LinearGradient
        colors={
          light
            ? [bg, shade(bg, 0.08), shade(bg, -0.06)]
            : [bg, shade(bg, -0.28), shade(bg, -0.45)]
        }
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  )

  if (image) {
    return (
      <ImageBackground source={{ uri: image }} style={styles.fill} imageStyle={styles.image}>
        <View style={[styles.fill, light ? styles.dimLight : styles.dim]}>{content}</View>
      </ImageBackground>
    )
  }

  return content
}

function isLightColor(hex: string): boolean {
  const cleaned = hex.replace('#', '')
  if (cleaned.length !== 6) return false
  const num = parseInt(cleaned, 16)
  const r = (num >> 16) & 0xff
  const g = (num >> 8) & 0xff
  const b = num & 0xff
  // Perceived luminance
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55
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
  image: { opacity: 0.35 },
  dim: { backgroundColor: 'rgba(11,58,79,0.35)' },
  dimLight: { backgroundColor: 'rgba(168,209,231,0.35)' },
})
