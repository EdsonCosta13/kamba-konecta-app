import type { Category, CategorySlug } from '#shared/types'

/**
 * As causas e as províncias, como a API as dá (GET /api/categories e /api/provinces). O plugin
 * catalog carrega-as uma vez, no SSR, e seguem para o navegador no payload.
 */
export function useCatalog() {
  const categories = useState<Category[]>('kc-categories', () => [])
  const provinces = useState<string[]>('kc-provinces', () => [])

  async function load() {
    // No SSR, com os cabeçalhos da página: o limite de pedidos da API conta por visitante
    const request = useRequestFetch()
    try {
      const [loadedCategories, loadedProvinces] = await Promise.all([
        request<Category[]>('/api/categories'),
        request<string[]>('/api/provinces'),
      ])
      categories.value = loadedCategories
      provinces.value = loadedProvinces
    } catch {
      // A API não respondeu: as listas ficam vazias e as páginas mostram o erro dos seus dados
    }
  }

  /** A causa de uma oportunidade (nome e ícone). */
  function getCategory(slug: CategorySlug): Category {
    return categories.value.find((c) => c.slug === slug) ?? { slug, label: slug, description: '', icon: 'heart' }
  }

  return { categories, provinces, getCategory, load }
}
