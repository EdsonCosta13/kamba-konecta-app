import type { Category, CategorySlug } from '#shared/types'

/**
 * As causas e as províncias, como a API as dá (GET /categories e /provinces). O plugin catalog
 * carrega-as uma vez por visita.
 */
export function useCatalog() {
  const categories = useState<Category[]>('kc-categories', () => [])
  const provinces = useState<string[]>('kc-provinces', () => [])

  /** A causa de uma oportunidade (nome e ícone). Enquanto as causas não chegam, mostra o slug. */
  function getCategory(slug: CategorySlug): Category {
    return categories.value.find((c) => c.slug === slug) ?? { slug, label: slug, description: '', icon: 'heart' }
  }

  return { categories, provinces, getCategory }
}
