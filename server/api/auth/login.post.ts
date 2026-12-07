// POST /api/auth/login → {{baseUrl}}/auth/login. Os tokens ficam em cookies httpOnly; o navegador
// recebe { user }.
export default defineEventHandler(async (event) => {
  const response = await callApi(event, '/auth/login', {
    method: 'POST',
    body: (await readRawBody(event, 'utf8')) ?? '',
    contentType: getRequestHeader(event, 'content-type'),
  })
  return startSession(event, response)
})
