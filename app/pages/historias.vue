<script setup lang="ts">
useSeoMeta({
  title: 'Histórias',
  description:
    'Voluntariado em imagens e vídeos: histórias de Angola e de outros países de África, de pessoas que ajudam a sua comunidade.',
})

// A primeira fica num recorte alto e estreito: precisa de uma pessoa ao centro
const heroPhotos = ['ambiente-arvores', 'comunidade-voluntarias', 'saude-agentes-comunitarias'].map(getPhoto)

// Fotografias largas (ocupam duas colunas), escolhidas para a grelha de 4 colunas fechar sem buracos
const WIDE = new Set([0, 5, 10, 11])
const featured = getVideo('UYVZID0cUv8')
const others = ['CF1TtLkMFT4', '8yT0HSE-KAY', 'csvNGKPUlQw'].map(getVideo)

// Galeria: todas as fotografias, abertas numa vista ampliada
const lightboxIndex = ref<number | null>(null)
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="stories-hero">
      <div class="container stories-hero__grid">
        <div class="stories-hero__content">
          <span class="eyebrow">Histórias</span>
          <h1>Pessoas que transformam comunidades</h1>
          <p class="stories-hero__lead">
            Vídeos de voluntários em Angola e imagens de quem ajuda em todo o continente africano. Inspira-te e
            descobre como podes fazer parte.
          </p>
          <div class="stories-hero__actions">
            <BaseButton to="#videos" size="lg"><AppIcon name="play" :size="16" /> Ver vídeos</BaseButton>
            <BaseButton to="#galeria" variant="outline" size="lg"><AppIcon name="image" :size="18" /> Galeria</BaseButton>
          </div>
        </div>

        <!-- Mosaico de três fotografias que entram em cascata -->
        <div class="mosaic" aria-hidden="true">
          <div v-for="(p, i) in heroPhotos" :key="p.slug" class="mosaic__item" :class="`mosaic__item--${i}`">
            <MediaPhoto :photo="p" :loading="i === 0 ? 'eager' : 'lazy'" sizes="(min-width: 960px) 25vw, 50vw" />
          </div>
        </div>
      </div>
    </section>

    <!-- VÍDEOS -->
    <section id="videos" class="section">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="Em vídeo"
          title="Voluntariado em acção"
          subtitle="O vídeo só é carregado quando carregas no play, para poupar os teus dados móveis."
        />
        <div class="videos">
          <MediaVideo v-reveal :video="featured" class="videos__featured" />
          <div class="videos__list">
            <MediaVideo v-for="(v, i) in others" :key="v.id" v-reveal="i + 1" :video="v" compact />
          </div>
        </div>
      </div>
    </section>

    <!-- GALERIA -->
    <section id="galeria" class="section section--alt">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="Galeria"
          title="Rostos do voluntariado em África"
          subtitle="Carrega numa fotografia para a ver em grande. No telemóvel, desliza para passar à seguinte."
        />
        <ul class="gallery">
          <li
            v-for="(p, i) in MEDIA_PHOTOS"
            :key="p.slug"
            v-reveal="i % 4"
            class="gallery__item"
            :class="{ 'gallery__item--wide': WIDE.has(i) }"
          >
            <button type="button" class="gallery__button" :aria-label="`Ampliar: ${p.caption}`" @click="lightboxIndex = i">
              <MediaPhoto :photo="p" sizes="(min-width: 960px) 33vw, (min-width: 600px) 50vw, 100vw" />
              <span class="gallery__caption" aria-hidden="true">
                <strong>{{ p.caption }}</strong>
                <small><AppIcon name="map-pin" :size="12" />{{ p.place }}</small>
              </span>
            </button>
          </li>
        </ul>
        <MediaLightbox v-model="lightboxIndex" :photos="MEDIA_PHOTOS" />
      </div>
    </section>

    <!-- CRÉDITOS -->
    <section class="section">
      <div v-reveal class="container credits">
        <div>
          <span class="eyebrow">Créditos</span>
          <h2>De onde vêm as imagens e os vídeos</h2>
          <p class="muted">
            As fotografias são ilustrativas: mostram voluntariado em vários países de África e não retratam acções da
            Kamba Konecta. Todas têm licença livre no Wikimedia Commons e foram redimensionadas e convertidas para WebP.
            Os vídeos pertencem aos canais indicados e são apresentados a partir do YouTube.
          </p>
        </div>
        <div class="credits__table-wrap">
          <table class="credits__table">
            <caption class="sr-only">Créditos das fotografias</caption>
            <thead>
              <tr>
                <th scope="col">Fotografia</th>
                <th scope="col">Autor</th>
                <th scope="col">Licença</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in MEDIA_PHOTOS" :key="p.slug">
                <th scope="row">
                  <a :href="p.source" target="_blank" rel="noopener">{{ p.caption }}</a>
                  <small>{{ p.place }}</small>
                </th>
                <td>{{ p.author }}</td>
                <td>
                  <a v-if="p.licenseUrl" :href="p.licenseUrl" target="_blank" rel="noopener">{{ p.license }}</a>
                  <template v-else>{{ p.license }}</template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- HERO ---------- */
.stories-hero {
  padding-block: var(--space-7) var(--space-8);
  background: var(--kc-mint);
  overflow: hidden;
}

.stories-hero__grid {
  display: grid;
  gap: var(--space-7);
  align-items: center;
}

@media (min-width: 960px) {
  .stories-hero__grid {
    grid-template-columns: 1fr 1fr;
  }
}

.stories-hero__content {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
}

.stories-hero__content > * {
  --kc-rise: 16px;
  animation: kc-fade-up 0.8s var(--ease-out) backwards;
}

.stories-hero__content > :nth-child(2) { animation-delay: 0.08s; }
.stories-hero__content > :nth-child(3) { animation-delay: 0.16s; }
.stories-hero__content > :nth-child(4) { animation-delay: 0.26s; }

.stories-hero h1 {
  font-size: var(--text-4xl);
}

.stories-hero__lead {
  max-width: 540px;
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}

.stories-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

/* Mosaico: uma fotografia alta à esquerda e duas à direita */
.mosaic {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: var(--space-3);
  aspect-ratio: 1 / 0.85;
}

.mosaic__item {
  overflow: hidden;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  animation: kc-pop-in 0.9s var(--ease-out) backwards;
}

.mosaic__item--0 {
  grid-row: 1 / span 2;
  border-radius: 46% 46% var(--radius-lg) var(--radius-lg) / 30% 30% var(--radius-lg) var(--radius-lg);
  animation-delay: 0.1s;
}

.mosaic__item--1 { animation-delay: 0.25s; }
.mosaic__item--2 { animation-delay: 0.4s; }

/* ---------- VÍDEOS ---------- */
.videos {
  display: grid;
  gap: var(--space-6);
  align-items: start;
}

@media (min-width: 960px) {
  .videos {
    grid-template-columns: 1.6fr 1fr;
  }
}

.videos__list {
  display: grid;
  gap: var(--space-5);
}

@media (min-width: 600px) and (max-width: 959px) {
  .videos__list {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* ---------- GALERIA ---------- */
.gallery {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  grid-auto-rows: 220px;
  grid-auto-flow: dense;
}

@media (min-width: 600px) {
  .gallery__item--wide {
    grid-column: span 2;
  }
}

.gallery__button {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: zoom-in;
  background: var(--kc-mint-strong);
}

.gallery__button :deep(img) {
  transition: scale 0.7s var(--ease-out), opacity 0.5s var(--ease);
}

.gallery__button:hover :deep(img),
.gallery__button:focus-visible :deep(img) {
  scale: 1.06;
}

/* Legenda desliza de baixo ao passar o rato (sempre visível em ecrãs tácteis) */
.gallery__caption {
  position: absolute;
  inset: auto 0 0;
  display: grid;
  gap: 2px;
  padding: var(--space-6) var(--space-4) var(--space-3);
  background: linear-gradient(to top, rgb(15 30 22 / 0.85), transparent);
  color: var(--kc-white);
  text-align: left;
  font-size: var(--text-sm);
  line-height: 1.3;
  transition: opacity var(--dur-base) var(--ease), translate var(--dur-base) var(--ease-out);
}

.gallery__caption small {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: rgb(255 255 255 / 0.75);
}

@media (hover: hover) {
  .gallery__caption {
    opacity: 0;
    translate: 0 12px;
  }

  .gallery__button:hover .gallery__caption,
  .gallery__button:focus-visible .gallery__caption {
    opacity: 1;
    translate: 0 0;
  }
}

/* ---------- CRÉDITOS ---------- */
.credits {
  display: grid;
  gap: var(--space-6);
}

@media (min-width: 960px) {
  .credits {
    grid-template-columns: 1fr 1.6fr;
    align-items: start;
  }
}

.credits h2 {
  margin-block: var(--space-2) var(--space-3);
  font-size: var(--text-2xl);
}

.credits__table-wrap {
  overflow-x: auto;
}

.credits__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.credits__table th,
.credits__table td {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  vertical-align: top;
}

.credits__table thead th {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.credits__table tbody th {
  display: grid;
  font-weight: 400;
}

.credits__table tbody th small {
  color: var(--color-text-muted);
}

.credits__table a {
  color: var(--kc-teal-dark);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
