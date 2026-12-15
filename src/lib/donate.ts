import { buildSepaPayload, formatIbanDisplay } from './sepa'

/**
 * Tellurion donation / “App unterstützen” SEPA details.
 * PLACEHOLDERS — Martin: replace with the real Tellurion IBAN + Empfängername.
 */
export const TELLURION_DONATE = {
  accountHolder: 'TELLURION',
  /** Placeholder IBAN — not a live account. Replace before release. */
  iban: 'DE00 0000 0000 0000 0000 00',
  purpose: 'FlohPay Unterstützung',
  /** Optional suggested amount (0 = open amount in EPC). */
  suggestedAmount: 0,
} as const

export function buildDonateHumanText(): string {
  const iban = formatIbanDisplay(TELLURION_DONATE.iban)
  const lines = [
    'FlohPay unterstützen — SEPA-Überweisung an Tellurion',
    '',
    `Empfänger: ${TELLURION_DONATE.accountHolder}`,
    `IBAN: ${iban}`,
    `Verwendungszweck: ${TELLURION_DONATE.purpose}`,
  ]
  if (TELLURION_DONATE.suggestedAmount > 0) {
    lines.push(`Betrag (Vorschlag): ${TELLURION_DONATE.suggestedAmount.toFixed(2)} EUR`)
  } else {
    lines.push('Betrag: frei wählbar')
  }
  lines.push('', 'EPC-Payload (für Banking-Apps, die Text übernehmen):', buildDonateEpcPayload())
  return lines.join('\n')
}

export function buildDonateEpcPayload(): string {
  return buildSepaPayload({
    name: TELLURION_DONATE.accountHolder,
    iban: TELLURION_DONATE.iban,
    amount: TELLURION_DONATE.suggestedAmount,
    purpose: TELLURION_DONATE.purpose,
  })
}
