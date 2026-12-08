import { apiBaseUrl } from '#shared/utils/api-base'

/**
 * Os dados públicos da API (oportunidades, facetas, números, causas e províncias) são pedidos
 * pelo navegador directamente à API, em NUXT_PUBLIC_API_BASE (http://localhost:3001/api): aparecem
 * assim no DevTools. Não levam sessão nem cookies. O resto (sessão, painel, candidaturas) continua a
 * passar pelo servidor do Nuxt, em /api/**, com os tokens em cookies httpOnly.
 *
 *   const api = usePublicApi()
 *   useFetch<Opportunity[]>('/opportunities', api.options)   // no navegador, não no SSR
 *   api.fetch<Opportunity[]>('/opportunities', { query })    // num clique
 */
export function usePublicApi() {
  const baseURL = apiBaseUrl(useRuntimeConfig().public.apiBase)
  return {
    baseURL,
    // server: false → o pedido é feito pelo navegador. No primeiro carregamento, a página aparece
    // primeiro sem estes dados; ao navegar no site, a página nova espera por eles.
    options: { baseURL, server: false } as const,
    fetch: $fetch.create({ baseURL, credentials: 'omit' }),
  }
}
