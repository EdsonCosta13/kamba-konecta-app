// GET /api/opportunities?q=&category=&province=&month=&limit=
export default defineEventHandler((event) => {
  const query = getQuery(event)
  const q = String(query.q ?? '').trim().toLowerCase()
  const category = String(query.category ?? '')
  const province = String(query.province ?? '')
  // Mês no formato AAAA-MM (ex.: 2026-12); outro formato é ignorado
  const month = /^\d{4}-\d{2}$/.test(String(query.month ?? '')) ? String(query.month) : ''
  const limit = Number(query.limit) || undefined

  const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const needle = normalize(q)

  const results = opportunities
    .filter((o) => !category || o.category === category)
    .filter((o) => !province || o.province === province)
    .filter((o) => !month || o.date.startsWith(month))
    .filter(
      (o) =>
        !needle ||
        normalize(`${o.title} ${o.summary} ${o.organization.name} ${o.municipality}`).includes(needle),
    )
    .sort((a, b) => a.date.localeCompare(b.date))

  return limit ? results.slice(0, limit) : results
})
