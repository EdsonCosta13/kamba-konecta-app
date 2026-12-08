<script setup lang="ts">
import type { CategorySlug, Opportunity, OpportunityFacets, PlatformStats } from '#shared/types'
import type { MediaVideo } from '~/utils/media'

const { brand } = useAppConfig()
const { getCategory } = useCatalog()

useSeoMeta({
  description: brand.description,
  ogTitle: `${brand.name} — ${brand.tagline}`,
  ogDescription: brand.description,
})

// Pedidos pelo navegador directamente à API (ver usePublicApi)
const api = usePublicApi()
const [{ data: featured }, { data: stats }, { data: facets }] = await Promise.all([
  useFetch<Opportunity[]>('/opportunities', { ...api.options, query: { limit: 6 } }),
  useFetch<PlatformStats>('/stats', api.options),
  useFetch<OpportunityFacets>('/facets', api.options),
])

/* ---------- HERO ----------
   Fotografias de fundo que se sucedem devagar (só CSS). A primeira fica sempre por baixo;
   as outras aparecem por cima, uma de cada vez. Há um botão para pausar. */
const heroSlides = ['jovens-celebram', 'saude-porta-a-porta', 'ambiente-arvores', 'desporto-futebol'].map(getPhoto)
const paused = ref(false)

// Atalhos por baixo da pesquisa: as províncias com mais oportunidades
const quickPlaces = computed(() =>
  Object.entries(facets.value?.provinces ?? {})
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name]) => name),
)

/* ---------- BENEFÍCIOS ---------- */
const benefits = [
  { icon: 'shield-check', lines: ['Organizações', 'verificadas'] },
  { icon: 'message', lines: ['Apoio em', 'cada passo'] },
  { icon: 'heart', lines: ['Voluntariado', 'ético e seguro'] },
  { icon: 'gift', lines: ['Inscrição', '100 % gratuita'] },
]

// Quem está por trás dos dados e dos vídeos que o site usa (ver /impacto e /historias)
const sources = ['ONU Voluntários', 'Charities Aid Foundation', 'Cruz Vermelha de Angola', 'TEDxLuanda', 'ANGOP']

/* ---------- HISTÓRIAS ----------
   Cartões verticais com a miniatura de cada vídeo; tocar abre o vídeo por cima da página. */
const stories = [
  {
    video: getVideo('UYVZID0cUv8'),
    headline: 'Histórias que mudam comunidades',
    tag: 'Cruz Vermelha de Angola',
    name: 'Cruz Vermelha de Angola',
    topic: 'Acções de saúde no terreno',
  },
  {
    video: getVideo('CF1TtLkMFT4'),
    headline: 'Um movimento nascido em Luanda',
    tag: 'TEDxLuanda',
    name: 'Simão Hossi (TEDxLuanda)',
    topic: 'Como nasceram os Voluntários de Luanda',
  },
  {
    video: getVideo('8yT0HSE-KAY'),
    headline: '150 voluntários contra a cólera',
    tag: 'Cruz Vermelha de Angola',
    name: 'Cruz Vermelha de Angola',
    topic: 'Formar para proteger os bairros',
  },
  {
    video: getVideo('csvNGKPUlQw'),
    headline: 'Para além do dever',
    tag: 'UN Volunteers',
    name: 'Voluntários da ONU',
    topic: 'Histórias de Moçambique',
  },
]
const playing = ref<MediaVideo | null>(null)

/* ---------- MOSAICO: causas e províncias ----------
   Grelha de 6 colunas (4 no tablet, 2 no telemóvel) com "grid-auto-flow: dense".
   A ordem e os tamanhos foram escolhidos para a grelha fechar sem buracos nos três tamanhos. */
type Tile =
  | { kind: 'cause'; slug: CategorySlug; size?: 'big' | 'wide' }
  | { kind: 'place'; name: string; tone: 'forest' | 'teal' | 'amber' | 'deep' }
  | { kind: 'all' }

const tiles: Tile[] = [
  { kind: 'cause', slug: 'educacao', size: 'big' },
  { kind: 'place', name: 'Luanda', tone: 'forest' },
  { kind: 'cause', slug: 'saude' },
  { kind: 'cause', slug: 'ambiente', size: 'wide' },
  { kind: 'cause', slug: 'inclusao', size: 'big' },
  { kind: 'place', name: 'Benguela', tone: 'teal' },
  { kind: 'place', name: 'Huambo', tone: 'amber' },
  { kind: 'cause', slug: 'cultura' },
  { kind: 'place', name: 'Huíla', tone: 'deep' },
  { kind: 'cause', slug: 'comunidade', size: 'big' },
  { kind: 'place', name: 'Cabinda', tone: 'forest' },
  { kind: 'place', name: 'Malanje', tone: 'teal' },
  { kind: 'all' },
]

function tileSize(tile: Tile) {
  if (tile.kind === 'all') return 'wide'
  return tile.kind === 'cause' ? (tile.size ?? 'small') : 'small'
}

function countLabel(count = 0) {
  if (count === 0) return 'Em breve'
  return count === 1 ? '1 oportunidade' : `${count} oportunidades`
}

const tilePhotoSizes: Record<string, string> = {
  big: '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw',
  wide: '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw',
  small: '(min-width: 1024px) 190px, (min-width: 640px) 25vw, 50vw',
}

/* ---------- COMO FUNCIONA ---------- */
const steps = [
  { icon: 'user', title: 'Cria o teu perfil', text: 'Diz-nos quem és, o que gostas de fazer e quanto tempo tens disponível.' },
  { icon: 'search', title: 'Escolhe uma causa', text: 'Explora oportunidades por causa, província ou data e candidata-te em poucos cliques.' },
  { icon: 'heart', title: 'Faz a diferença', text: 'Participa, regista as tuas horas e acompanha o impacto que estás a criar.' },
]

/* ---------- DESTAQUES (carrossel) ---------- */
const track = ref<HTMLElement>()
const atStart = ref(true)
const atEnd = ref(false)

function updateArrows() {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft < 8
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
}

function scrollFeatured(direction: 1 | -1) {
  const el = track.value
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollBy({ left: direction * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
}

// Os destaques chegam depois de a página aparecer: as setas recalculam-se quando os cartões entram
watch(featured, () => nextTick(updateArrows))

onMounted(() => {
  updateArrows()
  window.addEventListener('resize', updateArrows, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('resize', updateArrows))

/* ---------- O VOLUNTARIADO EM NÚMEROS (ver utils/impact.ts) ---------- */
const impactHighlights = [
  {
    value: 2.1,
    decimals: 1,
    suffix: ' mil milhões',
    label: 'de pessoas fazem voluntariado todos os meses, em todo o mundo.',
    source: 'ONU (UNV), 2025',
  },
  {
    value: 58.5,
    decimals: 1,
    suffix: ' %',
    label: 'da população adulta de África faz voluntariado: a taxa mais alta do mundo.',
    source: 'ONU (UNV), 2025',
  },
  {
    value: 29,
    decimals: 0,
    suffix: ' %',
    label: 'dos angolanos deram tempo a uma causa em 2024.',
    source: 'CAF, World Giving Report 2025',
  },
]

const values = [
  { icon: 'users', title: 'Comunidade', text: 'Juntamos pessoas, organizações e bairros à volta de causas comuns.' },
  { icon: 'hand', title: 'Participação', text: 'Cada pessoa tem algo a dar — tempo, talento ou simplesmente vontade.' },
  { icon: 'target', title: 'Transformação', text: 'Medimos o impacto para que cada acção conte de verdade.' },
]
</script>

<template>
  <div>
    <!-- HERO: fotografia de fundo, título e pesquisa -->
    <section class="hero" :class="{ 'hero--paused': paused }" aria-labelledby="hero-title">
      <div class="hero__media" aria-hidden="true">
        <div
          v-for="(photo, i) in heroSlides"
          :key="photo.slug"
          class="hero__slide"
          :class="i === 0 ? 'hero__slide--base' : i === heroSlides.length - 1 ? 'hero__slide--last' : 'hero__slide--next'"
          :style="{ '--i': i }"
        >
          <MediaPhoto :photo="photo" :loading="i === 0 ? 'eager' : 'lazy'" sizes="100vw" />
        </div>
      </div>

      <div class="container hero__content">
        <h1 id="hero-title" class="hero__title">Voluntariado em Angola em que podes confiar</h1>
        <p class="hero__lead">{{ brand.tagline }} Acções de organizações verificadas, perto de ti.</p>
        <HomeHeroSearch :facets="facets" class="hero__search" />
        <ul class="hero__chips" aria-label="Províncias com mais oportunidades">
          <li v-for="place in quickPlaces" :key="place">
            <NuxtLink :to="{ path: '/oportunidades', query: { provincia: place } }" class="hero__chip">
              <AppIcon name="map-pin" :size="15" />{{ place }}
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/oportunidades" class="hero__chip">Todas as províncias</NuxtLink>
          </li>
        </ul>
      </div>

      <button
        type="button"
        class="hero__pause"
        :aria-label="paused ? 'Retomar as fotografias de fundo' : 'Pausar as fotografias de fundo'"
        @click="paused = !paused"
      >
        <AppIcon :name="paused ? 'play' : 'pause'" :size="16" />
      </button>
    </section>

    <!-- BENEFÍCIOS -->
    <section class="benefits" aria-labelledby="beneficios-titulo">
      <div class="container benefits__inner">
        <div class="benefits__intro">
          <h2 id="beneficios-titulo">Os teus benefícios</h2>
          <p>O que nos torna diferentes</p>
        </div>
        <ul class="benefits__list">
          <li v-for="(b, i) in benefits" :key="b.icon" v-reveal="i" class="benefits__item">
            <span class="benefits__icon"><AppIcon :name="b.icon" :size="24" /></span>
            <span>{{ b.lines[0] }}<br />{{ b.lines[1] }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- CONFIANÇA: a comunidade e as fontes -->
    <section class="trust" aria-label="A Kamba Konecta em números e as nossas fontes">
      <div class="container trust__inner">
        <div v-if="stats" class="trust__card">
          <div class="trust__avatars" aria-hidden="true">
            <span>AM</span><span>JK</span><span>NS</span><span>+</span>
          </div>
          <p>
            <strong><CountUp :value="stats.volunteers" /> voluntários</strong>
            <span>{{ formatNumber(stats.organizations) }} organizações · {{ formatNumber(stats.communities) }} comunidades</span>
          </p>
        </div>
        <div class="trust__sources">
          <span class="trust__label">Dados e<br />histórias de</span>
          <ul>
            <li v-for="s in sources" :key="s">{{ s }}</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- HISTÓRIAS REAIS: vídeos em cartões verticais -->
    <section class="section stories-section" aria-labelledby="historias-titulo">
      <div class="container">
        <header v-reveal class="center-head">
          <h2 id="historias-titulo">Histórias reais, mudanças reais</h2>
          <p>Mais de 2 mil milhões de pessoas fazem voluntariado todos os meses. Estas são algumas delas.</p>
        </header>

        <ul class="stories">
          <li v-for="(s, i) in stories" :key="s.video.id" v-reveal="i" class="story">
            <div class="story__frame" aria-hidden="true">
              <img
                :src="videoThumb(s.video)"
                alt=""
                width="1280"
                height="720"
                loading="lazy"
                decoding="async"
                class="story__img"
                :style="{ objectPosition: s.video.focus }"
              />
              <span class="story__headline">{{ s.headline }}</span>
              <span class="story__play"><AppIcon name="play" :size="22" /></span>
              <span class="story__tag">{{ s.tag }}</span>
            </div>
            <p class="story__name">{{ s.name }} <span class="story__duration">· {{ s.video.duration }}</span></p>
            <!-- Um só botão por cartão; o ::after estica-o por cima de todo o cartão -->
            <button type="button" class="story__btn" @click="playing = s.video">
              {{ s.topic }}<span class="sr-only">: ver o vídeo «{{ s.video.title }}» ({{ s.video.duration }})</span>
            </button>
          </li>
        </ul>

        <div class="center-cta">
          <BaseButton to="/historias" variant="outline">
            Mais histórias e fotografias <AppIcon name="arrow-right" :size="16" />
          </BaseButton>
        </div>
      </div>
      <MediaVideoDialog v-model="playing" />
    </section>

    <!-- MOSAICO: causas e províncias -->
    <section class="section section--alt" aria-labelledby="mosaico-titulo">
      <div class="container">
        <header v-reveal class="center-head">
          <span class="eyebrow">Explorar</span>
          <h2 id="mosaico-titulo">Causas e províncias em destaque para 2026</h2>
          <p>Escolhe pelo que te move ou pelo sítio onde estás.</p>
        </header>

        <ul class="mosaic">
          <li
            v-for="(tile, i) in tiles"
            :key="tile.kind === 'cause' ? tile.slug : tile.kind === 'place' ? tile.name : 'all'"
            v-reveal="i % 6"
            class="mosaic__cell"
            :class="`mosaic__cell--${tileSize(tile)}`"
          >
            <!-- Causa: fotografia com barra de legenda -->
            <NuxtLink
              v-if="tile.kind === 'cause'"
              :to="{ path: '/oportunidades', query: { categoria: tile.slug } }"
              class="tile tile--photo"
            >
              <MediaPhoto :photo="categoryPhoto(tile.slug)" :sizes="tilePhotoSizes[tileSize(tile)]" class="tile__photo" />
              <span class="tile__bar">
                <AppIcon :name="getCategory(tile.slug).icon" :size="20" />
                <span class="tile__text">
                  <strong>{{ getCategory(tile.slug).label }}</strong>
                  <small>{{ countLabel(facets?.categories[tile.slug]) }}</small>
                </span>
              </span>
            </NuxtLink>

            <!-- Província: bloco de cor com os arcos do logótipo -->
            <NuxtLink
              v-else-if="tile.kind === 'place'"
              :to="{ path: '/oportunidades', query: { provincia: tile.name } }"
              class="tile tile--place"
              :class="`tile--${tile.tone}`"
            >
              <span class="tile__kicker"><AppIcon name="map-pin" :size="14" />Província</span>
              <span class="tile__text">
                <strong class="tile__place">{{ tile.name }}</strong>
                <small>{{ countLabel(facets?.provinces[tile.name]) }}</small>
              </span>
            </NuxtLink>

            <!-- Ver tudo -->
            <NuxtLink v-else to="/oportunidades" class="tile tile--all">
              <span class="tile__text">
                <strong>Ver todas as oportunidades</strong>
                <small v-if="facets">{{ facets.total }} acções em {{ Object.values(facets.provinces).filter(Boolean).length }} províncias</small>
              </span>
              <span class="tile__arrow"><AppIcon name="arrow-right" :size="22" /></span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- COMO FUNCIONA -->
    <section id="como-funciona" class="section">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="Como funciona"
          title="Do querer ajudar à acção, em três passos"
          subtitle="Tornamos simples encontrar onde o teu tempo faz mais falta."
          align="center"
        />
        <ol class="steps">
          <li v-for="(step, i) in steps" :key="step.title" v-reveal="i" class="steps__item">
            <span class="steps__num">{{ i + 1 }}</span>
            <span class="steps__icon"><AppIcon :name="step.icon" :size="26" /></span>
            <h3>{{ step.title }}</h3>
            <p class="muted">{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- OPORTUNIDADES EM DESTAQUE: carrossel -->
    <section class="section section--alt" aria-labelledby="destaques-titulo">
      <div class="container">
        <div v-reveal class="featured__head">
          <header class="featured__title">
            <span class="eyebrow">Oportunidades</span>
            <h2 id="destaques-titulo">Em destaque esta semana</h2>
            <p class="muted">Causas que precisam de ti agora.</p>
          </header>
          <div class="featured__controls">
            <button
              type="button"
              class="carousel-btn"
              aria-label="Oportunidades anteriores"
              aria-controls="destaques"
              :disabled="atStart"
              @click="scrollFeatured(-1)"
            >
              <AppIcon name="chevron-left" :size="22" />
            </button>
            <button
              type="button"
              class="carousel-btn"
              aria-label="Oportunidades seguintes"
              aria-controls="destaques"
              :disabled="atEnd"
              @click="scrollFeatured(1)"
            >
              <AppIcon name="chevron-right" :size="22" />
            </button>
            <BaseButton to="/oportunidades" variant="outline">
              Ver todas <AppIcon name="arrow-right" :size="16" />
            </BaseButton>
          </div>
        </div>

        <div id="destaques" ref="track" class="carousel" @scroll.passive="updateArrows">
          <OpportunityCard v-for="opp in featured" :key="opp.id" :opportunity="opp" class="carousel__item" />
        </div>
      </div>
    </section>

    <!-- O VOLUNTARIADO EM NÚMEROS -->
    <section class="numbers" aria-labelledby="numeros-titulo">
      <div class="container numbers__grid">
        <div v-reveal class="numbers__intro">
          <span class="eyebrow">O voluntariado em números</span>
          <h2 id="numeros-titulo">Não estás sozinho: há milhões de pessoas a ajudar</h2>
          <p>Dados recentes das Nações Unidas, da Charities Aid Foundation e da Cruz Vermelha de Angola.</p>
          <BaseButton to="/impacto" variant="accent">
            Ver gráficos e fontes <AppIcon name="arrow-right" :size="16" />
          </BaseButton>
        </div>
        <ul class="numbers__list">
          <li v-for="(n, i) in impactHighlights" :key="n.label" v-reveal="i + 1" class="numbers__item">
            <strong class="numbers__value"><CountUp :value="n.value" :decimals="n.decimals" />{{ n.suffix }}</strong>
            <span>{{ n.label }}</span>
            <small>{{ n.source }}</small>
          </li>
        </ul>
      </div>
    </section>

    <!-- MISSÃO -->
    <section class="section">
      <div class="container mission">
        <figure v-reveal class="mission__quote">
          <blockquote>
            <p class="mission__hello">Olá, somos a Kamba Konecta! <span aria-hidden="true">🤝</span></p>
            <p>
              Acreditamos no poder das pessoas para construir comunidades mais solidárias e participativas.
            </p>
            <p>
              Estamos aqui para promover o voluntariado, incentivar a participação social e transformar boas
              intenções em acções concretas.
            </p>
          </blockquote>
          <figcaption>{{ brand.tagline }}</figcaption>
        </figure>

        <div v-reveal="1" class="mission__values">
          <span class="eyebrow">O que nos guia</span>
          <h2>Kamba é amigo. E é assim que trabalhamos.</h2>
          <ul>
            <li v-for="v in values" :key="v.title">
              <span class="mission__icon"><AppIcon :name="v.icon" :size="22" /></span>
              <div>
                <h3>{{ v.title }}</h3>
                <p class="muted">{{ v.text }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section cta-wrap">
      <div class="container">
        <div v-reveal class="cta">
          <div>
            <h2>Pronto para fazer a diferença?</h2>
            <p>Cria a tua conta em menos de um minuto e começa a ajudar já este fim-de-semana.</p>
          </div>
          <div class="cta__actions">
            <BaseButton to="/registar" size="lg">Quero ser voluntário</BaseButton>
            <BaseButton to="/registar?tipo=organizacao" variant="light" size="lg">Registar organização</BaseButton>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ==========================================================================
   HERO
   Fica por baixo do cabeçalho (margem negativa); o cabeçalho fica transparente
   enquanto está por cima dele (ver AppHeader.vue, header--overlay).
   ========================================================================== */
.hero {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  min-height: min(780px, 100svh);
  margin-top: calc(var(--header-h) * -1);
  padding: calc(var(--header-h) + var(--space-6)) 0 var(--space-8);
  overflow: hidden;
  background: var(--kc-forest-dark);
  color: var(--kc-white);
  text-align: center;
  border-radius: 0 0 var(--radius-xl) var(--radius-xl);
}

/* No computador, o hero é um "cartão" com margem e cantos redondos, como no Volunteer World */
@media (min-width: 768px) {
  .hero {
    margin: calc(var(--header-h) * -1 + 10px) 12px 0;
    border-radius: var(--radius-xl);
  }
}

.hero__media,
.hero__slide {
  position: absolute;
  inset: 0;
}

.hero__media {
  z-index: -2;
}

.hero__slide :deep(.photo) {
  width: 100%;
  height: 100%;
}

/* Véu escuro: mais forte em cima (cabeçalho) e em baixo; o centro fica legível */
.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(ellipse 70% 55% at 50% 50%, rgb(10 26 19 / 0.38), transparent 75%),
    linear-gradient(180deg, rgb(10 26 19 / 0.62) 0%, rgb(10 26 19 / 0.22) 32%, rgb(10 26 19 / 0.3) 68%, rgb(10 26 19 / 0.72) 100%);
  pointer-events: none;
}

/* Sucessão de fotografias: 4 × 7 s = 28 s por volta.
   A base aproxima-se muito devagar; as outras entram por cima (1,5 s) e afastam-se
   ligeiramente enquanto estão à vista. A última sai devagar para revelar a base. */
.hero__slide--base {
  animation: hero-zoom 14s ease-in-out infinite alternate;
}

.hero__slide--next,
.hero__slide--last {
  opacity: 0;
  animation: hero-fade 28s linear infinite backwards;
  animation-delay: calc(var(--i) * 7s);
}

.hero__slide--last {
  animation-name: hero-fade-last;
}

.hero--paused .hero__slide {
  animation-play-state: paused;
}

@keyframes hero-zoom {
  to { scale: 1.06; }
}

@keyframes hero-fade {
  0% { opacity: 0; scale: 1.08; }
  5.36% { opacity: 1; }
  30.36% { opacity: 1; }
  30.4% { opacity: 0; scale: 1; }
  100% { opacity: 0; scale: 1; }
}

@keyframes hero-fade-last {
  0% { opacity: 0; scale: 1.08; }
  5.36% { opacity: 1; }
  25% { opacity: 1; }
  30.36% { opacity: 0; scale: 1; }
  100% { opacity: 0; scale: 1; }
}

.hero__content {
  display: grid;
  justify-items: center;
  gap: var(--space-5);
}

/* Entrada em cascata: título, texto, pesquisa e atalhos */
.hero__content > * {
  --kc-rise: 22px;
  animation: kc-fade-up 0.9s var(--ease-out) backwards;
}

.hero__content > :nth-child(2) { animation-delay: 0.1s; }
.hero__content > :nth-child(3) { animation-delay: 0.2s; }
.hero__content > :nth-child(4) { animation-delay: 0.3s; }

.hero__title {
  max-width: 22ch;
  color: var(--kc-white);
  font-size: clamp(2rem, 1.1rem + 3.6vw, 3.8rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.01em;
  text-transform: uppercase;
  text-shadow: 0 2px 30px rgb(0 0 0 / 0.35);
}

.hero__lead {
  max-width: 640px;
  text-wrap: balance;
  font-size: var(--text-xl);
  font-weight: 600;
  line-height: 1.4;
  color: rgb(255 255 255 / 0.94);
  text-shadow: 0 1px 14px rgb(0 0 0 / 0.4);
}

.hero__search {
  margin-top: var(--space-3);
}

.hero__chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero__chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 1rem;
  border: 1.5px solid rgb(255 255 255 / 0.78);
  border-radius: var(--radius-full);
  background: rgb(255 255 255 / 0.1);
  backdrop-filter: blur(6px);
  color: var(--kc-white);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  transition:
    background-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease),
    translate var(--dur-base) var(--ease-out);
}

.hero__chip:hover {
  background: var(--kc-white);
  color: var(--kc-forest);
  translate: 0 -2px;
}

.hero__pause {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-4);
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1.5px solid rgb(255 255 255 / 0.6);
  border-radius: 50%;
  background: rgb(0 0 0 / 0.25);
  color: var(--kc-white);
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease);
}

.hero__pause:hover {
  background: rgb(0 0 0 / 0.5);
}

.hero__pause :deep(.app-icon--play) {
  fill: currentColor;
}

/* Sem movimento, fica só a primeira fotografia e o botão não faz falta */
@media (prefers-reduced-motion: reduce) {
  .hero__pause {
    display: none;
  }
}

/* ==========================================================================
   BENEFÍCIOS e CONFIANÇA
   ========================================================================== */
.benefits {
  padding-block: var(--space-6);
}

.benefits__inner {
  display: grid;
  gap: var(--space-5);
  align-items: center;
}

@media (min-width: 1024px) {
  .benefits__inner {
    grid-template-columns: auto 1fr;
    gap: var(--space-8);
  }
}

.benefits__intro {
  text-align: center;
}

.benefits__intro h2 {
  font-size: var(--text-2xl);
  font-weight: 500;
}

.benefits__intro p {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.benefits__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4) var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 768px) {
  .benefits__list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

/* Ícone por cima do texto em ecrãs estreitos; ao lado, a partir de 1024 px */
.benefits__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
  overflow-wrap: break-word;
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.3;
  color: var(--color-text-muted);
}

.benefits__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
  transition: rotate 0.5s var(--ease-spring), scale 0.5s var(--ease-spring);
}

@media (min-width: 1024px) {
  .benefits__item {
    flex-direction: row;
    gap: var(--space-3);
    text-align: left;
  }
}

.benefits__item:hover .benefits__icon {
  rotate: -8deg;
  scale: 1.08;
}

.trust {
  padding-block: var(--space-5);
  background: #eeece6;
}

.trust__inner {
  display: grid;
  gap: var(--space-5);
  align-items: center;
  justify-items: center;
}

@media (min-width: 1024px) {
  .trust__inner {
    grid-template-columns: auto 1fr;
    gap: var(--space-7);
  }
}

.trust__card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.trust__card p {
  display: grid;
  line-height: 1.35;
}

.trust__card strong {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  color: var(--color-primary);
}

.trust__card span {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.trust__avatars {
  display: flex;
}

.trust__avatars span {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin-left: -8px;
  border: 2px solid var(--kc-white);
  border-radius: 50%;
  background: var(--kc-teal);
  color: var(--kc-white);
  font-family: var(--font-display);
  font-size: 0.7rem;
  font-weight: 600;
}

.trust__avatars span:first-child { margin-left: 0; background: var(--kc-forest); }
.trust__avatars span:nth-child(3) { background: var(--kc-amber); color: var(--kc-charcoal); }
.trust__avatars span:last-child { background: var(--kc-mint); color: var(--kc-forest); }

.trust__sources {
  display: grid;
  justify-items: center;
  gap: var(--space-3) var(--space-5);
}

/* Rótulo à esquerda e nomes à direita, como o "Como visto em" do Volunteer World */
@media (min-width: 768px) {
  .trust__sources {
    grid-template-columns: auto 1fr;
    align-items: center;
  }
}

.trust__label {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-align: center;
  color: var(--color-text-muted);
}

.trust__sources ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.trust__sources li {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #7f8c85;
  white-space: nowrap;
}

/* ==========================================================================
   Cabeçalhos centrados (estilo das secções do Volunteer World)
   ========================================================================== */
.center-head {
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  max-width: 680px;
  margin: 0 auto var(--space-6);
  text-align: center;
}

.center-head p {
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}

.center-cta {
  display: flex;
  justify-content: center;
  margin-top: var(--space-6);
}

/* ==========================================================================
   HISTÓRIAS: cartões verticais
   ========================================================================== */
.stories {
  display: grid;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Telemóvel: fila que desliza na horizontal, com o próximo cartão a espreitar */
@media (max-width: 599px) {
  .stories {
    grid-auto-flow: column;
    grid-auto-columns: 74%;
    gap: var(--space-4);
    margin-inline: calc(var(--space-4) * -1);
    padding: 0 var(--space-4) var(--space-2);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--space-4);
    scrollbar-width: none;
  }

  .story {
    scroll-snap-align: start;
  }
}

@media (min-width: 600px) {
  .stories { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (min-width: 960px) {
  .stories { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.story {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-1);
  text-align: center;
}

.story__frame {
  position: relative;
  display: grid;
  aspect-ratio: 7 / 10;
  margin-bottom: var(--space-3);
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--kc-charcoal);
  box-shadow: var(--shadow-md);
  transition: box-shadow var(--dur-base) var(--ease), translate 0.4s var(--ease-out);
}

.story__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 0.8s var(--ease-out);
}

/* Véu escuro em cima (título) e em baixo (assinatura) */
.story__frame::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.1) 42%, rgb(0 0 0 / 0.1) 62%, rgb(0 0 0 / 0.7) 100%);
}

.story__headline,
.story__play,
.story__tag {
  position: relative;
  z-index: 1;
}

.story__headline {
  align-self: start;
  padding: var(--space-6) var(--space-4) 0;
  color: var(--kc-white);
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 0.9rem + 1.1vw, 1.8rem);
  font-weight: 700;
  line-height: 1.12;
  text-transform: uppercase;
  text-wrap: balance;
  text-shadow: 0 2px 14px rgb(0 0 0 / 0.45);
}

.story__play {
  position: absolute;
  top: 58%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  translate: -50% -50%;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.28);
  backdrop-filter: blur(6px);
  color: var(--kc-white);
  transition: background-color var(--dur-base) var(--ease), scale var(--dur-base) var(--ease-spring);
}

.story__play :deep(svg) {
  margin-left: 3px;
  fill: currentColor;
}

.story__tag {
  align-self: end;
  padding: 0 var(--space-3) var(--space-5);
  color: var(--kc-white);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.story__name {
  font-weight: 600;
  color: var(--color-text);
}

.story__duration {
  font-weight: 400;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.story__btn {
  padding: 0;
  border: 0;
  background: none;
  color: var(--kc-teal-dark);
  font-size: var(--text-base);
  cursor: pointer;
}

/* O cartão inteiro é clicável, mas há só um botão para o teclado e leitores de ecrã */
.story__btn::after {
  content: '';
  position: absolute;
  inset: 0;
}

.story__btn:focus-visible {
  outline: none;
}

.story:has(.story__btn:focus-visible) .story__frame {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

.story:hover .story__frame {
  translate: 0 -4px;
  box-shadow: var(--shadow-lg);
}

.story:hover .story__img {
  scale: 1.05;
}

.story:hover .story__play {
  background: var(--kc-amber);
  color: var(--kc-charcoal);
  scale: 1.1;
}

.story:hover .story__btn {
  color: var(--kc-forest);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ==========================================================================
   MOSAICO: causas (fotografia) e províncias (cor da marca)
   ========================================================================== */
.mosaic {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 150px;
  grid-auto-flow: dense;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 640px) {
  .mosaic {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 180px;
  }
}

@media (min-width: 1024px) {
  .mosaic {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    grid-auto-rows: 190px;
    gap: 14px;
  }
}

.mosaic__cell--big {
  grid-column: span 2;
  grid-row: span 2;
}

.mosaic__cell--wide {
  grid-column: span 2;
}

.tile {
  --tone: var(--kc-forest);
  --tone-fg: var(--kc-white);
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--tone);
  color: var(--tone-fg);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--dur-base) var(--ease), translate 0.4s var(--ease-out);
}

.tile:hover {
  color: var(--tone-fg);
  translate: 0 -3px;
  box-shadow: var(--shadow-lg);
}

.tile__text {
  display: grid;
  min-width: 0;
  line-height: 1.2;
}

.tile__text strong {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
}

.tile__text small {
  font-size: var(--text-xs);
  opacity: 0.85;
}

/* Causa */
.tile__photo {
  position: absolute;
  inset: 0;
  z-index: -1;
  transition: scale 0.8s var(--ease-out);
}

.tile--photo:hover .tile__photo {
  scale: 1.06;
}

.tile__bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: rgb(18 30 25 / 0.55);
  backdrop-filter: blur(4px);
  transition: background-color var(--dur-base) var(--ease);
}

.tile--photo:hover .tile__bar {
  background: rgb(32 91 67 / 0.92);
}

/* Província: arcos concêntricos do logótipo no canto */
.tile--place {
  justify-content: space-between;
  padding: var(--space-4);
}

.tile--place::before {
  content: '';
  position: absolute;
  top: -55%;
  right: -55%;
  z-index: -1;
  width: 120%;
  aspect-ratio: 1;
  border: 18px solid rgb(255 255 255 / 0.14);
  border-radius: 50%;
  box-shadow: 0 0 0 22px rgb(255 255 255 / 0.06);
  transition: scale 0.8s var(--ease-out), rotate 0.8s var(--ease-out);
}

.tile--place:hover::before {
  scale: 1.15;
}

.tile--forest { --tone: var(--kc-forest); }
.tile--teal { --tone: var(--kc-teal-dark); }
.tile--deep { --tone: var(--kc-forest-dark); }
/* Âmbar: texto carvão (branco sobre âmbar não tem contraste suficiente) */
.tile--amber { --tone: var(--kc-amber); --tone-fg: var(--kc-charcoal); }

.tile__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.85;
}

.tile__text .tile__place {
  font-size: var(--text-xl);
  font-weight: 700;
}

/* Ver tudo */
.tile--all {
  --tone: var(--kc-white);
  --tone-fg: var(--kc-forest);
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 2px dashed var(--kc-mint-strong);
  box-shadow: none;
}

.tile--all:hover {
  border-color: var(--kc-teal);
}

.tile--all small {
  color: var(--color-text-muted);
  opacity: 1;
}

.tile__arrow {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--kc-amber);
  color: var(--kc-charcoal);
  transition: translate var(--dur-base) var(--ease-out);
}

.tile--all:hover .tile__arrow {
  translate: 4px 0;
}

.tile:focus-visible {
  outline-offset: 3px;
  border-radius: var(--radius-md);
}

/* ==========================================================================
   PASSOS
   ========================================================================== */
.steps {
  display: grid;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
}

.steps__item {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-3);
  justify-items: start;
  padding: var(--space-6) var(--space-5) var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.steps__num {
  position: absolute;
  top: var(--space-4);
  right: var(--space-5);
  font-family: var(--font-display);
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
  color: var(--kc-mint-strong);
}

.steps__icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  background: var(--kc-forest);
  color: var(--kc-white);
  transition: rotate 0.5s var(--ease-spring), scale 0.5s var(--ease-spring);
}

.steps__item:hover .steps__icon {
  rotate: -6deg;
  scale: 1.06;
}

.steps__item:nth-child(2) .steps__icon { background: var(--kc-teal); }
.steps__item:nth-child(3) .steps__icon { background: var(--kc-amber); color: var(--kc-charcoal); }

/* ==========================================================================
   DESTAQUES: carrossel
   ========================================================================== */
.featured__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.featured__title {
  display: grid;
  gap: var(--space-2);
}

.featured__title p {
  font-size: var(--text-lg);
}

.featured__controls {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.carousel-btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 2px solid var(--color-primary);
  border-radius: 50%;
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease),
    opacity var(--dur-base) var(--ease),
    scale var(--dur-fast) var(--ease);
}

.carousel-btn:hover:not(:disabled) {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.carousel-btn:active:not(:disabled) {
  scale: 0.92;
}

.carousel-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

@media (max-width: 599px) {
  .carousel-btn {
    display: none;
  }
}

/* Fila de cartões que desliza na horizontal e encaixa cartão a cartão.
   O padding (e a margem negativa a compensar) dá espaço à sombra e ao "salto" do hover. */
.carousel {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(85%, 340px);
  gap: var(--space-5);
  margin: -10px -6px -18px;
  padding: 10px 6px 18px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 6px;
  scrollbar-width: none;
}

.carousel::-webkit-scrollbar {
  display: none;
}

@media (min-width: 960px) {
  .carousel {
    grid-auto-columns: calc((100% - 12px - 2 * var(--space-5)) / 3);
  }
}

.carousel__item {
  scroll-snap-align: start;
}

/* ==========================================================================
   O VOLUNTARIADO EM NÚMEROS
   ========================================================================== */
.numbers {
  position: relative;
  padding-block: var(--space-8);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.85);
  overflow: hidden;
}

.numbers::before {
  content: '';
  position: absolute;
  right: -160px;
  top: -200px;
  width: 420px;
  height: 420px;
  border: 44px solid rgb(52 132 119 / 0.45);
  border-radius: 50%;
  animation: kc-breathe 10s ease-in-out infinite;
}

.numbers__grid {
  position: relative;
  display: grid;
  gap: var(--space-6);
  align-items: center;
}

@media (min-width: 960px) {
  .numbers__grid {
    grid-template-columns: 0.9fr 1.4fr;
  }
}

.numbers__intro {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
}

.numbers .eyebrow {
  color: var(--kc-amber);
}

.numbers h2 {
  color: var(--kc-white);
}

.numbers__list {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
}

.numbers__item {
  display: grid;
  gap: var(--space-2);
  align-content: start;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: rgb(255 255 255 / 0.07);
  border: 1px solid rgb(255 255 255 / 0.12);
}

.numbers__value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  line-height: 1.1;
  color: var(--kc-amber);
}

.numbers__item small {
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.6);
}

/* ==========================================================================
   MISSÃO
   ========================================================================== */
.mission {
  display: grid;
  gap: var(--space-7);
  align-items: center;
}

@media (min-width: 960px) {
  .mission { grid-template-columns: 1fr 1fr; }
}

.mission__quote {
  position: relative;
  margin: 0;
  padding: var(--space-7) var(--space-6);
  border-radius: var(--radius-xl);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.88);
  overflow: hidden;
}

.mission__quote::after {
  content: '';
  position: absolute;
  right: -120px;
  bottom: -130px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 30px solid var(--kc-amber);
  opacity: 0.9;
}

.mission__quote blockquote {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--space-4);
  margin: 0;
  font-size: var(--text-lg);
}

.mission__hello {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--kc-white);
}

.mission__quote figcaption {
  position: relative;
  z-index: 1;
  margin-top: var(--space-5);
  font-family: var(--font-display);
  font-style: italic;
  font-weight: 600;
  color: var(--kc-amber);
}

.mission__values {
  display: grid;
  gap: var(--space-4);
}

.mission__values ul {
  display: grid;
  gap: var(--space-5);
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.mission__values li {
  display: flex;
  gap: var(--space-4);
}

.mission__values h3 {
  margin-bottom: var(--space-1);
  font-size: var(--text-lg);
}

.mission__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border: 2px solid var(--kc-forest);
  border-radius: 50%;
  color: var(--kc-forest);
  transition: background-color var(--dur-base) var(--ease), color var(--dur-base) var(--ease);
}

.mission__values li:hover .mission__icon {
  background: var(--kc-forest);
  color: var(--kc-white);
}

/* ==========================================================================
   CTA
   ========================================================================== */
.cta-wrap {
  padding-top: 0;
}

.cta {
  position: relative;
  display: grid;
  gap: var(--space-5);
  align-items: center;
  padding: var(--space-7) var(--space-6);
  border-radius: var(--radius-xl);
  background: var(--kc-amber);
  color: var(--kc-charcoal);
  overflow: hidden;
}

@media (min-width: 900px) {
  .cta {
    grid-template-columns: 1fr auto;
    padding: var(--space-7) var(--space-8);
  }
}

.cta::before {
  content: '';
  position: absolute;
  right: -90px;
  bottom: -150px;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  border: 34px solid rgb(255 255 255 / 0.22);
  animation: kc-breathe 8s ease-in-out infinite;
}

.cta > * {
  position: relative;
}

.cta h2 {
  margin-bottom: var(--space-2);
  color: var(--kc-charcoal);
}

.cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
