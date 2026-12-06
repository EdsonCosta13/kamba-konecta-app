<script setup lang="ts">
import type { MediaVideo } from '~/utils/media'

// <MediaVideo :video="getVideo('UYVZID0cUv8')" />
// Mostra só a miniatura e um botão de play. O leitor do YouTube (pesado, com cookies)
// só é carregado quando a pessoa carrega no play, a partir de youtube-nocookie.com.
// Poupa dados móveis e torna a página muito mais rápida.
const props = withDefaults(defineProps<{ video: MediaVideo; compact?: boolean }>(), { compact: false })

const playing = ref(false)
const thumb = computed(() => `https://i.ytimg.com/vi/${props.video.id}/hqdefault.jpg`)
const embed = computed(
  () => `https://www.youtube-nocookie.com/embed/${props.video.id}?autoplay=1&rel=0&modestbranding=1&hl=pt`,
)
const watchUrl = computed(() => `https://www.youtube.com/watch?v=${props.video.id}`)
</script>

<template>
  <article class="video" :class="{ 'video--compact': compact }">
    <div class="video__frame">
      <Transition name="kc-fade" mode="out-in">
        <iframe
          v-if="playing"
          key="player"
          class="video__player"
          :src="embed"
          :title="video.title"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
        <button
          v-else
          key="poster"
          type="button"
          class="video__poster"
          :aria-label="`Reproduzir vídeo: ${video.title} (${video.duration})`"
          @click="playing = true"
        >
          <img :src="thumb" alt="" width="480" height="360" loading="lazy" decoding="async" class="video__thumb" />
          <span class="video__play" aria-hidden="true"><AppIcon name="play" :size="compact ? 22 : 30" /></span>
          <span class="video__duration" aria-hidden="true">{{ video.duration }}</span>
        </button>
      </Transition>
    </div>

    <div class="video__info">
      <h3 class="video__title">{{ video.title }}</h3>
      <p v-if="!compact" class="video__desc">{{ video.description }}</p>
      <p class="video__meta">
        <span><AppIcon name="map-pin" :size="14" />{{ video.place }}</span>
        <a :href="watchUrl" target="_blank" rel="noopener">
          {{ video.channel }} no YouTube<AppIcon name="external" :size="12" />
        </a>
      </p>
    </div>
  </article>
</template>

<style scoped>
.video {
  display: grid;
  gap: var(--space-3);
}

.video__frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--kc-charcoal);
  box-shadow: var(--shadow-md);
}

.video__player,
.video__poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.video__poster {
  display: grid;
  place-items: center;
  padding: 0;
  background: transparent;
  cursor: pointer;
}

/* As miniaturas "hqdefault" vêm em 4:3 com faixas pretas: o recorte 16:9 tira-as */
.video__thumb {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: scale 0.6s var(--ease-out), filter var(--dur-base) var(--ease);
}

.video__poster::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(23 67 47 / 0.55), transparent 55%);
}

.video__play {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--kc-amber);
  color: var(--kc-charcoal);
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.3);
  transition: scale var(--dur-base) var(--ease-spring), box-shadow var(--dur-base) var(--ease);
}

.video__play :deep(svg) {
  margin-left: 4px;
  fill: currentColor;
}

/* Anel que pulsa à volta do play: convida a carregar */
.video__play::before {
  content: '';
  position: absolute;
  inset: -6px;
  border: 2px solid rgb(230 162 60 / 0.6);
  border-radius: 50%;
  animation: pulse 2.4s var(--ease-out) infinite;
}

@keyframes pulse {
  from {
    opacity: 1;
    scale: 0.9;
  }

  to {
    opacity: 0;
    scale: 1.35;
  }
}

.video__poster:hover .video__thumb,
.video__poster:focus-visible .video__thumb {
  scale: 1.05;
}

.video__poster:hover .video__play,
.video__poster:focus-visible .video__play {
  scale: 1.1;
}

.video__poster:active .video__play {
  scale: 0.95;
}

.video__duration {
  position: absolute;
  right: var(--space-3);
  bottom: var(--space-3);
  z-index: 1;
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 0.7);
  color: var(--kc-white);
  font-size: var(--text-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.video__info {
  display: grid;
  gap: var(--space-1);
}

.video__title {
  font-size: var(--text-lg);
  line-height: 1.3;
}

.video--compact .video__title {
  font-size: var(--text-base);
}

.video--compact .video__play {
  width: 52px;
  height: 52px;
}

.video__desc {
  color: var(--color-text-muted);
}

.video__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.video__meta span,
.video__meta a {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.video__meta a {
  color: var(--kc-teal-dark);
  font-weight: 600;
}
</style>
