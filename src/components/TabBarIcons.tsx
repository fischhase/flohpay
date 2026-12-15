import Svg, { Circle, Path } from 'react-native-svg'
import { BRAND } from '../types'

const ICON = BRAND.sky

export function CoinsIcon({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Circle cx="14" cy="8" r="5.2" stroke={ICON} strokeWidth="2" />
      <Path
        d="M8.8 11.5c0 2.9 2.3 5.2 5.2 5.2s5.2-2.3 5.2-5.2"
        stroke={ICON}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path
        d="M8.8 16c0 2.9 2.3 5.2 5.2 5.2s5.2-2.3 5.2-5.2"
        stroke={ICON}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Path d="M11.2 8h5.6" stroke={ICON} strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  )
}

export function ListIcon({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path d="M7 9h14" stroke={ICON} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M7 14h14" stroke={ICON} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M7 19h14" stroke={ICON} strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  )
}

export function SettingsIcon({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path d="M6 9h16" stroke={ICON} strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M6 14h16" stroke={ICON} strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M6 19h16" stroke={ICON} strokeWidth="2.2" strokeLinecap="round" />
      <Circle cx="11" cy="9" r="2.4" fill={BRAND.deep} stroke={ICON} strokeWidth="1.6" />
      <Circle cx="18" cy="14" r="2.4" fill={BRAND.deep} stroke={ICON} strokeWidth="1.6" />
      <Circle cx="12.5" cy="19" r="2.4" fill={BRAND.deep} stroke={ICON} strokeWidth="1.6" />
    </Svg>
  )
}
