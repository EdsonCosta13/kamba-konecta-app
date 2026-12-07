// As causas e as províncias vêm da API. No SSR, a página espera por elas; no navegador já chegam
// no payload. Se a API não respondeu no SSR, o navegador tenta outra vez, sem atrasar a página.
export default defineNuxtPlugin({
  name: 'catalog',
  parallel: true,
  async setup() {
    const { categories, load } = useCatalog()
    if (categories.value.length) return
    if (import.meta.server) await load()
    else load()
  },
})
