// POST /api/auth/logout: termina a sessão na API (RN-08) e apaga os cookies. Sempre 204.
export default defineEventHandler(async (event) => {
  const refreshToken = getCookie(event, REFRESH_COOKIE)
  clearSessionCookies(event)
  if (refreshToken) await endApiSession(event, refreshToken)
  setResponseStatus(event, 204)
  return null
})
