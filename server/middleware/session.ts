import type { H3Event } from 'h3'

// Corre em todos os pedidos que chegam ao servidor do Nuxt.
export default defineEventHandler(async (event) => {
  // 1. O IP do visitante segue para a API em X-Forwarded-For, para os limites de pedidos contarem
  //    por pessoa e não pelo servidor do Nuxt (a API precisa de TRUST_PROXY=1). O endereço da
  //    ligação vai no fim, onde não pode ser forjado. Os pedidos internos do SSR não têm ligação
  //    (endereço vazio) e herdam este cabeçalho do pedido da página.
  const remote = event.node.req.socket?.remoteAddress
  if (remote) {
    const prior = getRequestHeader(event, 'x-forwarded-for')
    event.node.req.headers['x-forwarded-for'] = prior ? `${prior}, ${remote}` : remote
  }

  // 2. Antes de renderizar uma página, renova a sessão se o access token já expirou. Os
  //    cookies novos seguem com a página, e o SSR usa-os logo (ver replaceRequestCookies).
  if (isPageRequest(event) && !getCookie(event, ACCESS_COOKIE) && getCookie(event, REFRESH_COOKIE)) {
    try {
      await renewSession(event)
    } catch {
      // A API não respondeu: a página carrega e o próximo pedido tenta outra vez
    }
  }
})

function isPageRequest(event: H3Event) {
  if (event.method !== 'GET') return false
  if (/^\/(?:api|_nuxt|__nuxt|_ipx)(?:\/|$)/.test(event.path)) return false
  return (getRequestHeader(event, 'accept') ?? '').includes('text/html')
}
