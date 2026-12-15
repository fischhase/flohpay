import type { Settings } from '../types'

/** Same beneficiary used for SEPA payload and QR name display. */
export function beneficiaryName(settings: Settings, fallback = 'FlohPay'): string {
  return settings.accountHolder.trim() || settings.sellerName.trim() || fallback
}
