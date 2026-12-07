// Páginas só de contas de voluntário (as candidaturas). Usar depois de 'auth'.
export default defineNuxtRouteMiddleware(() => {
  const { isVolunteer } = useAuth()
  if (!isVolunteer.value) return navigateTo('/painel')
})
