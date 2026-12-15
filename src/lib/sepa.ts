/**
 * EPC QR payload for SEPA Credit Transfer (SCT), EPC069-12 version 002.
 * BIC intentionally empty (IBAN-only).
 *
 * Field order after Amount (EPC069-12):
 *  9 Purpose (AT-44) — 4-char code, empty for unstructured remittance
 * 10 Remittance structured (AT-05) — RF creditor reference; leave empty
 * 11 Remittance unstructured (AT-04) — Verwendungszweck free text
 *
 * Putting free text in field 10 makes banks show it as “Referenz”.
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
  const unstructuredRemittance = truncate(sanitize(opts.purpose.trim()), 140)

  return [
    'BCD',
    '002',
    '1',
    'SCT',
    '', // BIC
    name,
    iban,
    amountStr,
    '', // Purpose (AT-44) — empty so remittance is unstructured
    '', // Structured creditor reference (AT-05) — must stay empty
    unstructuredRemittance, // Unstructured remittance (AT-04) = Verwendungszweck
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
