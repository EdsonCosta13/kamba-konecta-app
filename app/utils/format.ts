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

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
