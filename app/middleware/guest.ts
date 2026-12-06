// Redirecciona quem já tem sessão para o painel (usado em /entrar e /registar).
export default defineNuxtRouteMiddleware(() => {
  const { isLoggedIn } = useAuth()
  if (isLoggedIn.value) {
    return navigateTo('/painel')
  }
})
