// Todas as outras rotas /api/** vão para a API com o mesmo caminho a partir do baseUrl
// (/api/me/stats → {{baseUrl}}/me/stats), a mesma query e o mesmo corpo, e com o access token da
// sessão no cabeçalho Authorization. A resposta volta sem mudanças.
export default defineEventHandler(async (event) => {
  // O refresh token só existe nos cookies httpOnly: a renovação é feita aqui, nunca pelo navegador
  if (/^\/api\/auth\/refresh(?:[/?]|$)/.test(event.path)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Rota não encontrada' })
  }

  const method = event.method
  const hasBody = method !== 'GET' && method !== 'HEAD'
  const body = hasBody ? ((await readRawBody(event, 'utf8')) ?? undefined) : undefined
  const contentType = getRequestHeader(event, 'content-type')
  const path = apiPathOf(event.path)
  const send = (accessToken: string | null) => callApi(event, path, { method, body, contentType, accessToken })

  try {
    const accessToken = await getAccessToken(event)
    let response = await send(accessToken)
    if (response.status === 401 && accessToken) {
      // O token pode ter expirado entretanto, ou a sessão terminou: renova uma vez e repete
      const renewed = await renewSession(event)
      if (renewed) response = await send(renewed)
    }
    return await sendApiResponse(event, response)
  } catch (error) {
    if (error instanceof ApiFailureError) return sendApiReply(event, error.reply)
    throw error
  }
})
