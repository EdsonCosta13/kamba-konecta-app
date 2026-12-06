import type { CategorySlug, OpportunityFacets } from '#shared/types'
import { CATEGORIES, PROVINCES } from '#shared/utils/catalog'

// GET /api/facets
// Quantas oportunidades há por província, causa e mês. Alimenta a barra de pesquisa
// ("Onde / Quando / O quê") e as contagens do mosaico da página inicial.
export default defineEventHandler((): OpportunityFacets => {
  const countBy = (pick: (o: (typeof opportunities)[number]) => string) => {
    const counts: Record<string, number> = {}
    for (const o of opportunities) {
      const key = pick(o)
      counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
  }

  const byProvince = countBy((o) => o.province)
  const byCategory = countBy((o) => o.category)
  const byMonth = countBy((o) => o.date.slice(0, 7))

  return {
    total: opportunities.length,
    provinces: Object.fromEntries(PROVINCES.map((p) => [p, byProvince[p] ?? 0])),
    categories: Object.fromEntries(CATEGORIES.map((c) => [c.slug, byCategory[c.slug] ?? 0])) as Record<
      CategorySlug,
      number
    >,
    months: Object.keys(byMonth)
      .sort()
      .map((value) => ({ value, count: byMonth[value]! })),
  }
})
