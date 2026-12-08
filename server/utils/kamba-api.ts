import type { H3Event } from 'h3'
import type { User } from '#shared/types'
import { apiBaseUrl } from '#shared/utils/api-base'

// Ligação à API (kamba-connect-api). O navegador fala só com o Nuxt, em /api/**; o servidor do
// Nuxt encaminha cada pedido para a API e guarda os tokens da sessão em cookies httpOnly: o
// JavaScript da página nunca vê o access token nem o refresh token.

export const ACCESS_COOKIE = 'kc_access'
export const REFRESH_COOKIE = 'kc_refresh'

// O cookie do access token expira um pouco antes do token: o Nuxt renova-o antes de a API o recusar
const ACCESS_MARGIN_SECONDS = 30
// A validade do refresh token na API (JWT_REFRESH_TTL)
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30
// Durante este tempo, quem chegar com o mesmo refresh token recebe o par novo já obtido
const SHARED_REFRESH_MS = 60_000
const API_TIMEOUT_MS = 15_000

export interface SessionTokens {
  accessToken: string
  /** Segundos até o access token expirar. */
  expiresIn: number
  refreshToken: string
}

/** Uma resposta da API já lida: pode ser enviada a vários pedidos. */
interface ApiReply {
  status: number
  statusText: string
  headers: Record<string, string>
  /** Texto (JSON); bytes nas respostas binárias */
  body: string | Uint8Array
}

export class ApiFailureError extends Error {
  constructor(readonly reply: ApiReply) {
    super(`A API respondeu ${reply.status}`)
  }
}

// Cabeçalhos da resposta da API que seguem para o navegador. Os X-RateLimit-* mostram, no
// DevTools, quantos pedidos ainda restam neste minuto (e que a resposta veio da API).
const FORWARDED_RESPONSE_HEADERS = [
  'content-type',
  'retry-after',
  'www-authenticate',
  'cache-control',
  'etag',
  'x-content-type-options',
  'x-ratelimit-limit',
  'x-ratelimit-remaining',
  'x-ratelimit-reset',
]

/**
 * O caminho de um pedido do navegador na API: /api/auth/me → /auth/me, relativo ao baseUrl.
 * A query segue igual.
 */
export function apiPathOf(browserPath: string) {
  return browserPath.replace(/^\/api(?=[/?]|$)/, '')
}

/**
 * Um pedido à API: `path` é relativo ao baseUrl (`/auth/login` → http://localhost:3001/api/auth/login).
 * Leva o IP do visitante em X-Forwarded-For (ver server/middleware/session.ts): a API conta os
 * limites de pedidos por pessoa, e não pelo servidor do Nuxt.
 */
export async function callApi(
  event: H3Event,
  path: string,
  init: { method?: string; body?: string; contentType?: string; accessToken?: string | null } = {},
): Promise<Response> {
  const { apiBase } = useRuntimeConfig(event)
  const headers = new Headers({ accept: 'application/json' })
  if (init.body !== undefined) headers.set('content-type', init.contentType || 'application/json')
  if (init.accessToken) headers.set('authorization', `Bearer ${init.accessToken}`)
  for (const name of ['x-forwarded-for', 'accept-language', 'user-agent']) {
    const value = getRequestHeader(event, name)
    if (value) headers.set(name, value)
  }

  const method = init.method ?? 'GET'
  const url = `${apiBaseUrl(apiBase)}${path}`
  const started = Date.now()
  try {
    const response = await fetch(url, {
      method,
      headers,
      body: init.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    })
    // Em desenvolvimento, o terminal do `nuxt dev` mostra cada pedido à API (sem corpos nem tokens)
    if (import.meta.dev) console.info(`[api] ${method} ${url} → ${response.status} (${Date.now() - started} ms)`)
    return response
  } catch {
    if (import.meta.dev) console.warn(`[api] ${method} ${url} → sem resposta (${Date.now() - started} ms)`)
    throw createError({
      statusCode: 502,
      statusMessage: 'Bad Gateway',
      message: 'Não foi possível ligar ao servidor da Kamba Konecta. Tenta outra vez daqui a pouco.',
    })
  }
}

/** Envia ao navegador a resposta da API: o mesmo código, o mesmo corpo. */
export async function sendApiResponse(event: H3Event, response: Response) {
  return sendApiReply(event, await readReply(response))
}

export function sendApiReply(event: H3Event, reply: ApiReply) {
  setResponseStatus(event, reply.status, reply.statusText)
  for (const [name, value] of Object.entries(reply.headers)) setResponseHeader(event, name, value)
  if (reply.status === 204 || reply.status === 304) return null
  return reply.body
}

async function readReply(response: Response): Promise<ApiReply> {
  const headers: Record<string, string> = {}
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = response.headers.get(name)
    if (value) headers[name] = value
  }
  // Uma resposta binária lida como texto ficaria estragada: os bytes seguem como vieram
  const textual = /^(?:application\/(?:[\w.+-]*\+)?json|text\/)/i.test(headers['content-type'] ?? 'text/')
  const body = textual ? await response.text() : new Uint8Array(await response.arrayBuffer())
  return { status: response.status, statusText: response.statusText, headers, body }
}

/**
 * O access token da sessão deste pedido, renovado se o cookie já tiver expirado.
 * null sem sessão.
 */
export function getAccessToken(event: H3Event): Promise<string | null> {
  const access = getCookie(event, ACCESS_COOKIE)
  return access ? Promise.resolve(access) : renewSession(event)
}

/**
 * Troca o refresh token por um par novo e guarda-o nos cookies. null, e os cookies apagados,
 * se a sessão já terminou. Lança ApiFailureError se a API não pôde responder (429, 5xx).
 */
export async function renewSession(event: H3Event): Promise<string | null> {
  const refreshToken = getCookie(event, REFRESH_COOKIE)
  if (!refreshToken) return null
  const tokens = await refreshOnce(event, refreshToken)
  if (!tokens) {
    clearSessionCookies(event)
    return null
  }
  saveSessionCookies(event, tokens)
  return tokens.accessToken
}

// Os refresh tokens servem uma vez, e reutilizar um termina a sessão inteira (RN-07). Os
// pedidos que chegam em simultâneo com o mesmo refresh token (vários pedidos de uma página,
// o SSR e o navegador) partilham por isso uma só renovação. Só em memória, no máximo
// SHARED_REFRESH_MS, e nunca registado. Com várias instâncias do Nuxt, o mesmo navegador tem de
// chegar sempre à mesma (sessões "sticky" no balanceador).
const refreshes = new Map<string, { result: Promise<SessionTokens | null>; expiresAt: number }>()

function refreshOnce(event: H3Event, refreshToken: string): Promise<SessionTokens | null> {
  const now = Date.now()
  for (const [key, entry] of refreshes) if (entry.expiresAt <= now) refreshes.delete(key)

  const key = refreshToken
  const existing = refreshes.get(key)
  if (existing) return existing.result

  const result = requestRefresh(event, refreshToken)
  refreshes.set(key, { result, expiresAt: now + SHARED_REFRESH_MS })
  // Uma falha passageira (API em baixo, 429) não fica guardada: o pedido seguinte tenta outra vez
  result.catch(() => refreshes.delete(key))
  return result
}

async function requestRefresh(event: H3Event, refreshToken: string): Promise<SessionTokens | null> {
  const response = await callApi(event, '/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  })
  if (response.ok) return (await response.json()) as SessionTokens
  // Token expirado, desconhecido ou já usado: a sessão terminou
  if (response.status === 400 || response.status === 401) return null
  throw new ApiFailureError(await readReply(response))
}

/**
 * Login e registo: guarda os tokens em cookies e devolve só a conta. Uma sessão anterior
 * neste navegador termina.
 */
export async function startSession(event: H3Event, response: Response) {
  if (!response.ok) return sendApiResponse(event, response)
  const session = (await response.json()) as SessionTokens & { user: User }

  const previous = getCookie(event, REFRESH_COOKIE)
  if (previous) await endApiSession(event, previous)

  saveSessionCookies(event, session)
  setResponseStatus(event, response.status)
  return { user: session.user }
}

/** Termina na API a sessão de um refresh token. Sem erros: a sessão local acaba de qualquer forma. */
export async function endApiSession(event: H3Event, refreshToken: string) {
  try {
    await callApi(event, '/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) })
  } catch {
    // A API não respondeu: o refresh token expira sozinho
  }
}

export function saveSessionCookies(event: H3Event, tokens: SessionTokens) {
  const options = cookieOptions(event)
  setCookie(event, ACCESS_COOKIE, tokens.accessToken, {
    ...options,
    maxAge: Math.max(tokens.expiresIn - ACCESS_MARGIN_SECONDS, 10),
  })
  setCookie(event, REFRESH_COOKIE, tokens.refreshToken, { ...options, maxAge: REFRESH_MAX_AGE_SECONDS })
  replaceRequestCookies(event, { [ACCESS_COOKIE]: tokens.accessToken, [REFRESH_COOKIE]: tokens.refreshToken })
}

export function clearSessionCookies(event: H3Event) {
  const options = cookieOptions(event)
  deleteCookie(event, ACCESS_COOKIE, options)
  deleteCookie(event, REFRESH_COOKIE, options)
  replaceRequestCookies(event, { [ACCESS_COOKIE]: null, [REFRESH_COOKIE]: null })
}

function cookieOptions(event: H3Event) {
  return {
    httpOnly: true,
    // Lax: os cookies não seguem em pedidos POST vindos de outros sites
    sameSite: 'lax' as const,
    secure: Boolean(useRuntimeConfig(event).sessionCookieSecure),
    path: '/',
  }
}

/**
 * Muda também os cookies do pedido em curso. No SSR, os pedidos internos a /api/** levam os
 * cabeçalhos do pedido da página: assim usam logo os tokens acabados de renovar.
 */
function replaceRequestCookies(event: H3Event, values: Record<string, string | null>) {
  const cookies: Record<string, string> = { ...parseCookies(event) }
  for (const [name, value] of Object.entries(values)) {
    if (value === null) delete cookies[name]
    else cookies[name] = value
  }
  event.node.req.headers.cookie = Object.entries(cookies)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join('; ')
}
