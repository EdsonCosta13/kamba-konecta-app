// POST /api/auth/register → {{baseUrl}}/auth/register. O registo já inicia sessão (RN-04): os
// tokens ficam em cookies httpOnly; o navegador recebe { user } com 201.
export default defineEventHandler(async (event) => {
  const response = await callApi(event, '/auth/register', {
    method: 'POST',
    body: (await readRawBody(event, 'utf8')) ?? '',
    contentType: getRequestHeader(event, 'content-type'),
  })
  return startSession(event, response)
})
