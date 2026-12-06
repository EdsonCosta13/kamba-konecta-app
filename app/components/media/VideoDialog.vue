<script setup lang="ts">
import type { MediaVideo } from '~/utils/media'

// <MediaVideoDialog v-model="video" />
// Abre um vídeo do YouTube por cima da página, num <dialog> nativo (o navegador trata do
// foco, da tecla Esc e de bloquear a página por trás). O leitor só é criado quando o
// diálogo abre e é destruído ao fechar, para o som parar logo.
const video = defineModel<MediaVideo | null>({ default: null })

const dialog = ref<HTMLDialogElement>()

watch(video, (value) => {
  const el = dialog.value
  if (!el) return
  if (value && !el.open) el.showModal()
  if (!value && el.open) el.close()
})

const embed = computed(() =>
  video.value
    ? `https://www.youtube-nocookie.com/embed/${video.value.id}?autoplay=1&rel=0&modestbranding=1&hl=pt`
    : '',
)

function onClose() {
  video.value = null
}

// Clique no fundo escuro (fora do vídeo) fecha
function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="video-dialog"
    :aria-label="video ? `Vídeo: ${video.title}` : 'Vídeo'"
    @close="onClose"
    @click="onBackdrop"
  >
    <div v-if="video" class="video-dialog__inner">
      <button type="button" class="video-dialog__close" aria-label="Fechar vídeo" @click="dialog?.close()">
        <AppIcon name="x" :size="22" />
      </button>

      <div class="video-dialog__frame">
        <iframe
          :src="embed"
          :title="video.title"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />
      </div>

      <div class="video-dialog__info">
        <h2 class="video-dialog__title">{{ video.title }}</h2>
        <p class="video-dialog__desc">{{ video.description }}</p>
        <p class="video-dialog__meta">
          <span><AppIcon name="map-pin" :size="14" />{{ video.place }}</span>
          <span><AppIcon name="clock" :size="14" />{{ video.duration }}</span>
          <a :href="`https://www.youtube.com/watch?v=${video.id}`" target="_blank" rel="noopener">
            {{ video.channel }} no YouTube<AppIcon name="external" :size="12" />
          </a>
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.video-dialog {
  width: min(960px, 100vw - 2rem);
  max-width: none;
  max-height: calc(100dvh - 2rem);
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--kc-charcoal);
  color: var(--kc-white);
  overflow: auto;
}

.video-dialog[open] {
  animation: kc-pop-in 0.35s var(--ease-out);
}

.video-dialog::backdrop {
  background: rgb(15 25 20 / 0.82);
  backdrop-filter: blur(4px);
  animation: kc-fade-in 0.3s var(--ease);
}

.video-dialog__inner {
  position: relative;
}

.video-dialog__frame {
  aspect-ratio: 16 / 9;
  background: #111916;
}

.video-dialog__frame iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

.video-dialog__close {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  z-index: 2;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: rgb(0 0 0 / 0.6);
  color: var(--kc-white);
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease), scale var(--dur-fast) var(--ease);
}

.video-dialog__close:hover {
  background: rgb(0 0 0 / 0.85);
}

.video-dialog__close:active {
  scale: 0.92;
}

.video-dialog__info {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.video-dialog__title {
  font-size: var(--text-lg);
  color: var(--kc-white);
}

.video-dialog__desc {
  color: rgb(255 255 255 / 0.78);
}

.video-dialog__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.7);
}

.video-dialog__meta span,
.video-dialog__meta a {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.video-dialog__meta a {
  color: var(--kc-amber);
  font-weight: 600;
}
</style>
