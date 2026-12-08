/**
 * O baseUrl da API, sempre com o prefixo /api e sem barra no fim. Aceita o endereço com ou sem
 * o /api (http://localhost:3001/api ou http://localhost:3001): todas as rotas da API estão em /api.
 */
export function apiBaseUrl(apiBase: unknown) {
  let base = String(apiBase)
  while (base.endsWith('/')) base = base.slice(0, -1)
  return base.endsWith('/api') ? base : `${base}/api`
}
