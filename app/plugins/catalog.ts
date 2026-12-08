import type { Category } from '#shared/types'

// As causas e as províncias vêm da API, uma vez por visita.
// - Páginas públicas: o navegador pede-as directamente à API (vêem-se no DevTools, ver usePublicApi).
// - Painel: o SSR pede-as através do Nuxt, como o resto do painel, e seguem no payload; assim o
//   painel aparece logo com os nomes e ícones das causas.
export default defineNuxtPlugin({
  name: 'catalog',
  parallel: true,
  async setup(nuxtApp) {
    const { categories, provinces } = useCatalog()
    if (categories.value.length) return

    if (import.meta.server) {
      if (!useRequestURL().pathname.startsWith('/painel')) return
      // Com os cabeçalhos da página: o limite de pedidos da API conta por visitante
      const request = useRequestFetch()
      try {
        const [loadedCategories, loadedProvinces] = await Promise.all([
          request<Category[]>('/api/categories'),
          request<string[]>('/api/provinces'),
        ])
        categories.value = loadedCategories
        provinces.value = loadedProvinces
      } catch {
        // A API não respondeu: o navegador tenta outra vez
      }
      return
    }

    // O pedido parte já, mas as listas só mudam depois da hidratação: o HTML do servidor foi
    // feito sem elas e tem de ser retomado tal como veio.
    const hydrated = nuxtApp.isHydrating
      ? new Promise<void>((resolve) => nuxtApp.hooks.hookOnce('app:suspense:resolve', () => resolve()))
      : undefined
    const api = usePublicApi()
    Promise.all([api.fetch<Category[]>('/categories'), api.fetch<string[]>('/provinces'), hydrated])
      .then(([loadedCategories, loadedProvinces]) => {
        categories.value = loadedCategories
        provinces.value = loadedProvinces
      })
      .catch(() => {
        // A API não respondeu: os filtros ficam sem causas e províncias; as páginas mostram o erro dos seus dados
      })
  },
})
