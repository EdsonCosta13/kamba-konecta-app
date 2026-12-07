import type { ApiErrorBody } from '#shared/types'

// Leitura dos erros da API, vindos de $fetch (FetchError) ou de useFetch (NuxtError). O corpo
// é { statusCode, message, error }; na validação, `message` é uma lista "campo: problema".

const FALLBACK = 'Não foi possível concluir o pedido. Verifica a ligação e tenta outra vez.'

function errorBody(error: unknown): Partial<ApiErrorBody> | undefined {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: unknown }).data
    if (data && typeof data === 'object') return data as Partial<ApiErrorBody>
  }
  return undefined
}

/** O código HTTP do erro (401, 404, 409…), ou undefined sem resposta. */
export function apiStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const { statusCode, status } = error as { statusCode?: number; status?: number }
  return statusCode ?? status
}

/** A mensagem para mostrar, em português, como a API a escreveu. */
export function apiErrorMessage(error: unknown, fallback = FALLBACK): string {
  const message = errorBody(error)?.message
  if (Array.isArray(message)) return message.map((item) => item.replace(/^[\w.]+: /, '')).join(' ')
  return typeof message === 'string' && message ? message : fallback
}

/**
 * O erro de uma página que mostra um recurso (uma oportunidade): 404 quando a API diz que não
 * existe, ou sem erro e sem dados; senão o código e a mensagem que vieram (502 com a API parada…).
 */
export function pageError(error: unknown, notFoundMessage: string) {
  const status = apiStatus(error)
  if (!error || status === 404) return createError({ statusCode: 404, message: notFoundMessage, fatal: true })
  return createError({ statusCode: status && status >= 400 ? status : 500, message: apiErrorMessage(error), fatal: true })
}

/** Erros de validação por campo: { email: "Email inválido" }. O primeiro de cada campo. */
export function apiFieldErrors(error: unknown): Record<string, string> {
  const message = errorBody(error)?.message
  const fields: Record<string, string> = {}
  if (!Array.isArray(message)) return fields
  for (const item of message) {
    const match = /^([\w.]+): (.+)$/.exec(item)
    const field = match?.[1]?.split('.')[0]
    if (field && match?.[2] && !fields[field]) fields[field] = match[2]
  }
  return fields
}
