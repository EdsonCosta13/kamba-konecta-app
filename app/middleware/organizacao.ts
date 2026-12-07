// Páginas só de contas de organização (publicar e gerir oportunidades). Usar depois de 'auth'.
export default defineNuxtRouteMiddleware(() => {
  const { isOrganization } = useAuth()
  if (!isOrganization.value) return navigateTo('/painel')
})
