// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  // Valores por omissão; em produção mudam-se com variáveis de ambiente (ver .env.example).
  runtimeConfig: {
    // O baseUrl da API (kamba-connect-api) para o servidor do Nuxt: a sessão, o painel e as
    // candidaturas. Encaminha /api/<rota> para <baseUrl>/<rota>: /api/auth/login →
    // http://localhost:3001/api/auth/login. Sem o /api no fim (http://localhost:3001), acrescenta-o.
    apiBase: 'http://localhost:3001/api', // NUXT_API_BASE
    // Cookies da sessão só por HTTPS. Desligado em desenvolvimento ($development, abaixo).
    sessionCookieSecure: true, // NUXT_SESSION_COOKIE_SECURE
    public: {
      // O baseUrl da API para o navegador: os dados públicos (oportunidades, facetas, números,
      // causas, províncias) são pedidos directamente aqui. A API tem de ter a origem do site em CORS_ORIGINS.
      apiBase: 'http://localhost:3001/api', // NUXT_PUBLIC_API_BASE
      // Mostra as contas de demonstração (da seed da API) na página de entrada
      showDemoAccounts: true, // NUXT_PUBLIC_SHOW_DEMO_ACCOUNTS
    },
  },

  // `nuxt dev` corre em http://localhost: os cookies Secure não seriam guardados por todos os navegadores
  $development: {
    runtimeConfig: { sessionCookieSecure: false },
  },

  router: {
    // Âncoras na mesma página (ex.: /#como-funciona) deslizam suavemente.
    // Mudanças de página saltam logo para o topo, para não competirem com a transição.
    options: { scrollBehaviorType: 'smooth' },
  },

  app: {
    // Transições entre páginas com a View Transitions API do navegador
    // (Chrome, Edge, Safari 18+, Firefox 144+). Os estilos estão em main.css.
    viewTransition: true,
    // Alternativa para navegadores sem View Transitions; desligada pelo middleware
    // transicoes.global.ts quando a API existe, para não animar duas vezes.
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'page', mode: 'out-in' },

    head: {
      htmlAttrs: { lang: 'pt-AO' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      meta: [
        { name: 'theme-color', content: '#205B43' },
        {
          name: 'description',
          content:
            'Kamba Konecta — plataforma de voluntariado e acção social. Conectar pessoas, transformar comunidades.',
        },
      ],
      link: [
        // Ícones gerados a partir do símbolo "K" do logótipo oficial
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/png', href: '/icon-192.png', sizes: '192x192' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700&family=Poppins:wght@500;600;700&display=swap',
        },
      ],
    },
  },
})
