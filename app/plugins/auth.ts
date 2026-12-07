// Na primeira página (SSR), carrega a conta da sessão a partir dos cookies. O estado segue para
// o navegador no payload: as navegações seguintes já sabem quem entrou, sem outro pedido.
export default defineNuxtPlugin(async () => {
  if (import.meta.client) return
  const cookie = useRequestHeaders(['cookie']).cookie ?? ''
  if (/(?:^|;\s*)kc_(?:access|refresh)=/.test(cookie)) await useAuth().fetchUser()
})
