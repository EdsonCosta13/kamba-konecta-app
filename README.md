# Kamba Konecta

> Conectar pessoas, transformar comunidades.

Plataforma de voluntariado e acção social. Este repositório contém o **template base** da aplicação, construído com [Nuxt 4](https://nuxt.com) (Vue 3 + TypeScript), sem dependências extra de UI — o sistema de design é CSS puro com tokens da identidade visual.

A documentação da **Fase 2 — Conceção e Design** (arquitectura da informação, design visual e especificação de média e interactividade) está em [`docs/README.md`](docs/README.md).

As **regras de negócio** (actores, permissões, vagas, ciclo das candidaturas, contrato da API e critérios de aceitação) estão em [`docs/REGRAS-DE-NEGOCIO.md`](docs/REGRAS-DE-NEGOCIO.md). O documento também serve de prompt para gerar a API com um assistente de IA.

## Começar

Os dados (oportunidades, contas, candidaturas) vêm da API, no repositório [`kamba-connect-api`](../kamba-connect-api). Arranca-a primeiro (porta 3001, ver o README dela) e depois:

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
npm run preview    # pré-visualizar o build
```

Para entrar, usa as contas de demonstração criadas pela seed da API (palavra-passe `kamba2026`): `voluntario@example.com` (Ana Domingos) e `organizacao@example.com` (Mar Limpo Angola). A página **Entrar** mostra-as e preenche o formulário com um clique.

### Variáveis de ambiente

Os valores por omissão servem para desenvolvimento. Em produção, definem-se como variáveis de ambiente do servidor (ver [`.env.example`](.env.example)):

| Variável | Por omissão | Descrição |
| --- | --- | --- |
| `NUXT_API_BASE` | `http://localhost:3001/api` | O `{{baseUrl}}` da API. O servidor do Nuxt encaminha `/api/<rota>` para `<baseUrl>/<rota>`. Sem o `/api` no fim (`http://localhost:3001`), acrescenta-o |
| `NUXT_SESSION_COOKIE_SECURE` | `true` (`false` no `npm run dev`) | Cookies da sessão só por HTTPS. `false` para servir o build por `http://` fora de `localhost`. Definida no `.env`, vale também no `npm run dev` |
| `NUXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `true` | Mostra as contas de demonstração na página Entrar |

### Ligação à API

O navegador fala só com o Nuxt. Os pedidos a `/api/**` chegam ao servidor do Nuxt, que os encaminha para a API com o mesmo caminho a partir do `{{baseUrl}}` (`/api/auth/me` → `http://localhost:3001/api/auth/me`), a mesma query e o mesmo corpo, e devolve a resposta tal como vem (incluindo os erros, `{ statusCode, message, error }`). Por isso os caminhos e as formas das respostas são os do contrato da API (secção 8 das regras de negócio).
- **Catálogo.** As causas e as províncias vêm de `GET /api/categories` e `/api/provinces`, carregadas uma vez no SSR (`app/plugins/catalog.ts`, `useCatalog()`) e enviadas ao navegador no payload.

- **Sessão.** `POST /api/auth/login` e `/api/auth/register` guardam o access token e o refresh token em cookies `httpOnly` e `SameSite=Lax` (`kc_access`, `kc_refresh`), e devolvem ao navegador só `{ user }`: o JavaScript da página nunca vê os tokens. Em cada pedido, o servidor do Nuxt junta o cabeçalho `Authorization: Bearer …`.
- **Renovação.** Quando o access token expira (15 minutos), o servidor do Nuxt troca o refresh token por um par novo e actualiza os cookies, antes de encaminhar o pedido ou de renderizar a página. Os pedidos simultâneos com o mesmo refresh token partilham uma só renovação: a API termina a sessão inteira se um refresh token for usado duas vezes (RN-07). Com várias instâncias do Nuxt, o balanceador tem de enviar cada navegador sempre para a mesma.
- **`POST /api/auth/logout`** termina a sessão na API e apaga os cookies. `/api/auth/refresh` não está disponível para o navegador.
- **IP do visitante.** O Nuxt envia-o à API em `X-Forwarded-For`, para os limites de pedidos (10 por minuto no login) contarem por pessoa e não pelo servidor do Nuxt. A API precisa de `TRUST_PROXY=1`.

O código está em `server/` (o encaminhamento) e em `app/composables/useAuth.ts` (a conta com sessão, carregada no SSR por `app/plugins/auth.ts`).

### Versão estática (HTML, CSS e JS puro)

A pasta [`versao-html/`](versao-html/) contém o mesmo site sem Nuxt nem dependências.
Para abrir, basta fazer **duplo clique em `versao-html/index.html`**; não precisa de servidor nem de `npm install`.
Os detalhes estão em [`versao-html/LEIA-ME.md`](versao-html/LEIA-ME.md).

## Páginas

| Rota                  | Descrição                                               | Layout      |
| --------------------- | ------------------------------------------------------- | ----------- |
| `/`                   | Página inicial (hero com pesquisa, histórias em vídeo, mosaico de causas e províncias…) | `default`   |
| `/oportunidades`      | Lista com pesquisa e filtros sincronizados no URL (causa, província, mês, compromisso, só com vagas, organização), 12 de cada vez com "Mostrar mais" | `default`   |
| `/oportunidades/:id`  | Detalhe da oportunidade e candidatura ("Quero participar", estado e cancelamento) | `default`   |
| `/impacto`            | O voluntariado em números: gráficos do mundo e de Angola, com fontes | `default` |
| `/historias`          | Vídeos, galeria de fotografias (com vista ampliada) e créditos | `default` |
| `/sobre`              | Missão e valores                                        | `default`   |
| `/entrar`, `/registar`| Autenticação (voluntário ou organização)                | `auth`      |
| `/painel`             | Painel (sessão): números, próximas actividades e recomendações (voluntário) ou as oportunidades da organização | `dashboard` |
| `/painel/candidaturas` | As candidaturas do voluntário, com filtro e cancelamento | `dashboard` |
| `/painel/oportunidades/nova` | Publicar uma oportunidade (organização)          | `dashboard` |
| `/painel/oportunidades/:id` | Candidaturas recebidas: confirmar, recusar, concluir com as horas; apagar (organização) | `dashboard` |
| `/painel/oportunidades/:id/editar` | Editar uma oportunidade (organização)     | `dashboard` |
| `/guia-de-estilo`     | Guia vivo de cores, tipografia e componentes            | `default`   |

## Estrutura

```
app/
  assets/css/main.css     # tokens de design (cores, tipografia, espaçamento) + base
  app.config.ts           # nome, slogan, contactos e redes da marca
  components/
    AppHeader / AppFooter / AppLogo / AppIcon / SectionHeading
    base/                 # <BaseButton> <BaseCard> <BaseBadge> <BaseInput> <BaseSelect> <BaseTextarea>
    opportunity/          # <OpportunityCard>, <OpportunityForm> (publicar e editar)
    dashboard/StatCard.vue
    chart/                # <ChartFrame> <ChartBars> <ChartGroupedBars> <ChartDumbbell> <ChartSegmented>
    home/HeroSearch.vue   # <HomeHeroSearch> pesquisa "Onde / Quando / O quê" da página inicial
    media/                # <MediaPhoto> (WebP responsivo) <MediaVideo> (YouTube ao clicar) <MediaLightbox> <MediaVideoDialog>
    CountUp.vue           # números que contam até ao valor ao aparecerem
  composables/            # useAuth (a conta com sessão), useCatalog (causas e províncias da API), useActiveOpportunity (transição cartão → detalhe)
  layouts/                # default, auth, dashboard
  middleware/             # auth, guest, organizacao, voluntario, transicoes.global (View Transitions vs. transições do Vue)
  plugins/                # auth.ts (carrega a conta no SSR), catalog.ts (causas e províncias), reveal.ts (directiva v-reveal)
  pages/
  utils/                  # formatação e datas de Angola, erros da API (api.ts), cores das causas, media.ts, impact.ts
  error.vue               # páginas 404/500
public/images/voluntariado/ # fotografias WebP (640/1280 px), licenças livres — créditos em /historias
server/
  api/auth/               # login, register, logout: os tokens da API em cookies httpOnly
  api/[...path].ts        # encaminha o resto de /api/** para a API, com o access token
  middleware/session.ts   # IP do visitante e renovação da sessão antes de renderizar
  utils/kamba-api.ts      # pedidos à API, cookies da sessão e renovação dos tokens
shared/                   # tipos (as respostas da API) e os rótulos dos estados das candidaturas
```

## Paleta de cores

| Cor               | Hex       | Token CSS       | Papel                                  |
| ----------------- | --------- | --------------- | -------------------------------------- |
| Verde floresta    | `#205B43` | `--kc-forest`   | Principal — marca, títulos, botões     |
| Verde-azulado     | `#348477` | `--kc-teal`     | Secundária — organização de conteúdos  |
| Âmbar             | `#E6A23C` | `--kc-amber`    | Destaque — chamadas para acção         |
| Verde muito claro | `#E7EFE8` | `--kc-mint`     | Fundo de apoio                         |
| Branco quente     | `#F7F5EF` | `--kc-cream`    | Fundo principal                        |
| Carvão            | `#26332E` | `--kc-charcoal` | Texto                                  |

Nos componentes use os **tokens semânticos** (`--color-primary`, `--color-accent`, `--color-text-muted`…) em vez das cores directas. Texto sobre âmbar deve ser carvão (`--color-on-accent`), nunca branco, para manter o contraste.

Os gráficos usam tokens próprios (`--chart-1` verde `#16825E`, `--chart-2` âmbar `#CC8216`, rampa `--chart-seq-1…4`): as cores da marca são pouco saturadas para dados. Estes tons passaram num validador de paletas (luminosidade, croma, separação para daltonismo e contraste ≥ 3:1).

## Movimento

- Transições entre páginas com a **View Transitions API** (`app.viewTransition` no `nuxt.config.ts`); a faixa do cartão de oportunidade expande-se até ao cabeçalho do detalhe. Em navegadores sem a API, usa-se a transição do Vue.
- Tokens de duração e curvas (`--dur-*`, `--ease-*`) e animações reutilizáveis (`kc-fade-up`, `kc-pop`…) em `main.css`.
- Anima-se só `opacity` e `translate`/`scale`/`rotate`. Com **movimento reduzido** activo no sistema, tudo é desligado.

## Próximos passos

- [x] Base de dados e API real ([`kamba-connect-api`](../kamba-connect-api))
- [x] Autenticação real: sessão com os tokens da API em cookies httpOnly
- [x] Candidaturas (`POST /api/applications`) e área da organização para publicar oportunidades
- [ ] Imagens reais das acções em `app/assets/images`
- [x] Filtros "só com vagas", "compromisso" e organização na lista (`available`, `commitment`, `organization`), com paginação (`limit`, `offset`)
