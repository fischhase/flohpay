import { Image } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { beneficiaryName } from '../lib/beneficiary'
import { buildSepaPayload } from '../lib/sepa'
import type { Settings } from '../types'

const brandLogo = require('../../assets/flohpay-brand-logo.png')

interface Props {
  settings: Settings
  amount: number
  purpose: string
  size?: number
}

export function SepaQrCode({ settings, amount, purpose, size = 260 }: Props) {
  const beneficiary = beneficiaryName(settings, 'Verkäufer')
  const payload = buildSepaPayload({
    name: beneficiary,
    iban: settings.iban,
    amount,
    purpose,
  })

  const logo =
    settings.logoMode === 'custom' && settings.customLogoUri
      ? { uri: settings.customLogoUri }
      : brandLogo

  return (
    <QRCode
      value={payload}
      size={size}
      ecl="H"
      quietZone={12}
      backgroundColor="#FFFFFF"
      color="#0B3A4F"
      logo={logo}
      logoSize={Math.round(size * 0.18)}
      logoBackgroundColor="#FFFFFF"
      logoMargin={4}
      logoBorderRadius={8}
    />
  )
}

// Keep Image import available for metro asset typing side-effects if needed
void Image
