# Kamba Konecta

> Conectar pessoas, transformar comunidades.

Plataforma de voluntariado e acção social. Este repositório contém o **template base** da aplicação, construído com [Nuxt 4](https://nuxt.com) (Vue 3 + TypeScript), sem dependências extra de UI — o sistema de design é CSS puro com tokens da identidade visual.

A documentação da **Fase 2 — Conceção e Design** (arquitectura da informação, design visual e especificação de média e interactividade) está em [`docs/README.md`](docs/README.md).

## Começar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
npm run preview    # pré-visualizar o build
```

### Versão estática (HTML, CSS e JS puro)

A pasta [`versao-html/`](versao-html/) contém o mesmo site sem Nuxt nem dependências.
Para abrir, basta fazer **duplo clique em `versao-html/index.html`**; não precisa de servidor nem de `npm install`.
Os detalhes estão em [`versao-html/LEIA-ME.md`](versao-html/LEIA-ME.md).

## Páginas

| Rota                  | Descrição                                               | Layout      |
| --------------------- | ------------------------------------------------------- | ----------- |
| `/`                   | Página inicial (hero com pesquisa, histórias em vídeo, mosaico de causas e províncias…) | `default`   |
| `/oportunidades`      | Lista com pesquisa e filtros (sincronizados no URL)     | `default`   |
| `/oportunidades/:id`  | Detalhe da oportunidade e candidatura                   | `default`   |
| `/impacto`            | O voluntariado em números: gráficos do mundo e de Angola, com fontes | `default` |
| `/historias`          | Vídeos, galeria de fotografias (com vista ampliada) e créditos | `default` |
| `/sobre`              | Missão e valores                                        | `default`   |
| `/entrar`, `/registar`| Autenticação (voluntário ou organização)                | `auth`      |
| `/painel`             | Painel do utilizador (protegido)                        | `dashboard` |
| `/guia-de-estilo`     | Guia vivo de cores, tipografia e componentes            | `default`   |

## Estrutura

```
app/
  assets/css/main.css     # tokens de design (cores, tipografia, espaçamento) + base
  app.config.ts           # nome, slogan, contactos e redes da marca
  components/
    AppHeader / AppFooter / AppLogo / AppIcon / SectionHeading
    base/                 # <BaseButton> <BaseCard> <BaseBadge> <BaseInput> <BaseSelect>
    opportunity/Card.vue  # <OpportunityCard>
    dashboard/StatCard.vue
    chart/                # <ChartFrame> <ChartBars> <ChartGroupedBars> <ChartDumbbell> <ChartSegmented>
    home/HeroSearch.vue   # <HomeHeroSearch> pesquisa "Onde / Quando / O quê" da página inicial
    media/                # <MediaPhoto> (WebP responsivo) <MediaVideo> (YouTube ao clicar) <MediaLightbox> <MediaVideoDialog>
    CountUp.vue           # números que contam até ao valor ao aparecerem
  composables/            # useAuth (sessão de demonstração), useActiveOpportunity (transição cartão → detalhe)
  layouts/                # default, auth, dashboard
  middleware/             # auth, guest, transicoes.global (View Transitions vs. transições do Vue)
  plugins/reveal.ts       # directiva v-reveal (aparecer ao fazer scroll)
  pages/
  utils/                  # formatação, cores das causas, media.ts (fotos e vídeos), impact.ts (dados e fontes)
  error.vue               # páginas 404/500
public/images/voluntariado/ # fotografias WebP (640/1280 px), licenças livres — créditos em /historias
server/
  api/                    # GET /api/opportunities (?q=&category=&province=&month=), /api/opportunities/:id, /api/stats, /api/facets
  utils/mock-data.ts      # dados de exemplo
shared/                   # tipos e catálogos usados pela app e pela API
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

- [ ] Base de dados e API real (substituir `server/utils/mock-data.ts`)
- [ ] Autenticação real (ex.: `nuxt-auth-utils`) no lugar de `useAuth`
- [ ] Candidaturas (`POST /api/applications`) e área da organização para publicar oportunidades
- [ ] Imagens reais das acções em `app/assets/images`
