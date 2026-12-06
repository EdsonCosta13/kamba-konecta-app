<script setup lang="ts">
import type { MediaPhoto } from '~/utils/media'

// <MediaLightbox v-model="index" :photos="photos" />
// Vista ampliada de uma galeria, num <dialog> nativo: o navegador trata do foco, da tecla
// Esc e de bloquear a página por trás. Setas do teclado, botões e gesto de deslizar
// (telemóvel) mudam de fotografia.
const props = defineProps<{ photos: MediaPhoto[] }>()
const index = defineModel<number | null>({ default: null })

const dialog = ref<HTMLDialogElement>()
const direction = ref<'next' | 'prev'>('next')
const current = computed(() => (index.value === null ? null : props.photos[index.value]))

watch(index, (value) => {
  const el = dialog.value
  if (!el) return
  if (value !== null && !el.open) el.showModal()
  if (value === null && el.open) el.close()
})

function go(step: 1 | -1) {
  if (index.value === null) return
  direction.value = step === 1 ? 'next' : 'prev'
  index.value = (index.value + step + props.photos.length) % props.photos.length
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') go(1)
  if (event.key === 'ArrowLeft') go(-1)
}

// Fechar com Esc ou com o botão: o <dialog> avisa com o evento "close"
function onClose() {
  index.value = null
}

// Clique no fundo escuro (fora da fotografia) fecha
function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}

// Deslizar com o dedo: mais de 50 px na horizontal muda de fotografia
let startX = 0
function onPointerDown(event: PointerEvent) {
  startX = event.clientX
}
function onPointerUp(event: PointerEvent) {
  const dx = event.clientX - startX
  if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
}
</script>

<template>
  <dialog
    ref="dialog"
    class="lightbox"
    aria-label="Fotografia ampliada"
    @close="onClose"
    @click="onBackdrop"
    @keydown="onKeydown"
  >
    <div v-if="current" class="lightbox__inner">
      <button type="button" class="lightbox__close" aria-label="Fechar" @click="dialog?.close()">
        <AppIcon name="x" :size="22" />
      </button>

      <div class="lightbox__stage" @pointerdown="onPointerDown" @pointerup="onPointerUp">
        <Transition :name="`slide-${direction}`" mode="out-in">
          <img
            :key="current.slug"
            :src="photoUrl(current)"
            :alt="current.alt"
            :width="current.widths[current.widths.length - 1]"
            :height="Math.round(current.widths[current.widths.length - 1]! / current.ratio)"
            class="lightbox__img"
            draggable="false"
          />
        </Transition>

        <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Fotografia anterior" @click="go(-1)">
          <AppIcon name="chevron-left" :size="26" />
        </button>
        <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Fotografia seguinte" @click="go(1)">
          <AppIcon name="chevron-right" :size="26" />
        </button>
      </div>

      <div class="lightbox__caption" aria-live="polite">
        <p>
          <strong>{{ current.caption }}</strong>
          <span class="lightbox__place">{{ current.place }}<template v-if="current.year">, {{ current.year }}</template></span>
        </p>
        <p class="lightbox__credit">
          Foto: {{ current.author }} ·
          <a v-if="current.licenseUrl" :href="current.licenseUrl" target="_blank" rel="noopener">{{ current.license }}</a>
          <template v-else>{{ current.license }}</template>
          · <a :href="current.source" target="_blank" rel="noopener">Wikimedia Commons</a>
          <span class="lightbox__count">{{ (index ?? 0) + 1 }} / {{ photos.length }}</span>
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.lightbox {
  width: min(1100px, 100vw - 2rem);
  max-width: none;
  max-height: calc(100dvh - 2rem);
  padding: 0;
  border: 0;
  border-radius: var(--radius-lg);
  background: var(--kc-charcoal);
  color: var(--kc-white);
  overflow: hidden;
}

/* Abre com um pequeno zoom e o fundo escurece devagar */
.lightbox[open] {
  animation: kc-pop-in 0.35s var(--ease-out);
}

.lightbox::backdrop {
  background: rgb(15 25 20 / 0.82);
  backdrop-filter: blur(4px);
  animation: kc-fade-in 0.3s var(--ease);
}

.lightbox__inner {
  position: relative;
  display: grid;
}

.lightbox__stage {
  position: relative;
  display: grid;
  place-items: center;
  height: min(70dvh, 720px);
  background: #111916;
  touch-action: pan-y;
  overflow: hidden;
}

.lightbox__img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
}

.lightbox__close {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  z-index: 2;
}

.lightbox__close,
.lightbox__nav {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  background: rgb(0 0 0 / 0.55);
  color: var(--kc-white);
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease), scale var(--dur-fast) var(--ease);
}

.lightbox__close:hover,
.lightbox__nav:hover {
  background: rgb(0 0 0 / 0.8);
}

.lightbox__close:active,
.lightbox__nav:active {
  scale: 0.92;
}

.lightbox__nav {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
}

.lightbox__nav--prev {
  left: var(--space-3);
}

.lightbox__nav--next {
  right: var(--space-3);
}

.lightbox__caption {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.lightbox__caption strong {
  font-family: var(--font-display);
  font-weight: 600;
}

.lightbox__place {
  margin-left: var(--space-2);
  color: rgb(255 255 255 / 0.7);
}

.lightbox__credit {
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.7);
}

.lightbox__credit a {
  color: var(--kc-amber);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.lightbox__count {
  float: right;
  font-variant-numeric: tabular-nums;
}

/* A fotografia seguinte entra pelo lado para onde se navega */
.slide-next-enter-active,
.slide-prev-enter-active {
  transition: opacity 0.3s var(--ease-out), translate 0.35s var(--ease-out);
}

.slide-next-leave-active,
.slide-prev-leave-active {
  transition: opacity 0.15s var(--ease), translate 0.15s var(--ease);
}

.slide-next-enter-from,
.slide-prev-leave-to {
  opacity: 0;
  translate: 40px 0;
}

.slide-next-leave-to,
.slide-prev-enter-from {
  opacity: 0;
  translate: -40px 0;
}
</style>
