export function parseAmountInput(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/\s/g, '')
    .replace(/€/g, '')
    .replace(',', '.')
  if (!normalized) return null
  const n = Number(normalized)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100) / 100
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function formatTimeDe(iso: string): string {
  return new Intl.DateTimeFormat('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function isSameLocalDay(iso: string, day = new Date()): boolean {
  const d = new Date(iso)
  return (
    d.getFullYear() === day.getFullYear() &&
    d.getMonth() === day.getMonth() &&
    d.getDate() === day.getDate()
  )
}

/** Local calendar day key YYYY-MM-DD */
export function localDayKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0, 0)
}

export function formatDayLabelDe(key: string, today = new Date()): string {
  const day = parseDayKey(key)
  if (localDayKey(today) === key) return 'Heute'
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  if (localDayKey(yesterday) === key) return 'Gestern'
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(day)
}

export function shiftDayKey(key: string, deltaDays: number): string {
  const d = parseDayKey(key)
  d.setDate(d.getDate() + deltaDays)
  return localDayKey(d)
}
