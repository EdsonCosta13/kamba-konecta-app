// Quando o navegador suporta a View Transitions API, é ela que anima a mudança de página.
// Desligamos as transições do Vue (pageTransition / layoutTransition) para não animar duas vezes.
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server || !document.startViewTransition) return
  to.meta.pageTransition = false
  to.meta.layoutTransition = false
})
