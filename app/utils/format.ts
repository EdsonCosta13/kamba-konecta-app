const LOCALE = 'pt-AO'

/** "2026-11-21" → "sáb., 21 de nov." */
export function formatDate(iso: string, options: Intl.DateTimeFormatOptions = {}) {
  // Meio-dia UTC evita que o fuso horário mude o dia.
  const date = new Date(`${iso}T12:00:00Z`)
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    ...options,
  }).format(date)
}

/** Um instante ISO (createdAt, em UTC) no dia e hora de Angola: "7 de dez., 14:05". */
export function formatInstant(iso: string) {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Luanda',
  }).format(new Date(iso))
}

/** "2026-12" → "Dezembro de 2026" */
export function formatMonth(yearMonth: string) {
  const date = new Date(`${yearMonth}-15T12:00:00Z`)
  const text = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** 18350 → "18 350" */
export function formatNumber(value: number) {
  return new Intl.NumberFormat(LOCALE).format(value)
}

export function spotsLeft(spots: number, taken: number) {
  return Math.max(spots - taken, 0)
}

/** O dia de hoje em Angola (AAAA-MM-DD), como a API o conta (RN-60). */
export function todayInAngola() {
  // en-CA escreve as datas como AAAA-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Luanda' }).format(new Date())
}

/** Uma acção pontual cuja data já passou (RN-24). As recorrentes nunca "passam". */
export function hasTakenPlace(opportunity: { commitment: string; date: string }) {
  return opportunity.commitment === 'pontual' && opportunity.date < todayInAngola()
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
