/**
 * EPC QR payload for SEPA Credit Transfer (SCT), EPC069-12 version 002.
 * BIC intentionally empty (IBAN-only).
 */
export function buildSepaPayload(opts: {
  name: string
  iban: string
  amount: number
  purpose: string
}): string {
  const name = truncate(sanitize(opts.name.trim()), 70)
  const iban = opts.iban.trim().toUpperCase().replace(/\s+/g, '')
  const amount = Number.isFinite(opts.amount) ? opts.amount : 0
  const amountStr = amount > 0 ? `EUR${amount.toFixed(2)}` : ''
  const remittance = truncate(sanitize(opts.purpose.trim()), 140)

  return [
    'BCD',
    '002',
    '1',
    'SCT',
    '',
    name,
    iban,
    amountStr,
    '',
    remittance,
  ].join('\n')
}

export function formatIbanDisplay(iban: string): string {
  const compact = iban.replace(/\s+/g, '').toUpperCase()
  return compact.replace(/(.{4})/g, '$1 ').trim()
}

export function isPlausibleIban(iban: string): boolean {
  const compact = iban.replace(/\s+/g, '').toUpperCase()
  return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact)
}

function sanitize(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function truncate(value: string, max: number): string {
  return value.length <= max ? value : value.slice(0, max)
}
