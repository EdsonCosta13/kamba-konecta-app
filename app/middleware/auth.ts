// Protege páginas que exigem sessão iniciada.
export default defineNuxtRouteMiddleware((to) => {
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn.value) {
    return navigateTo({ path: '/entrar', query: { redirect: to.fullPath } })
  }
})
