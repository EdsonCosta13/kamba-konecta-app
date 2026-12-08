<script setup lang="ts">
import type { OpportunityImage } from '#shared/types'

// <OpportunityGallery :images="opp.images" :title="opp.title" />
// A galeria de uma oportunidade, em miniaturas (a primeira é a capa). Um clique abre a imagem
// inteira, sem cortes, num <dialog> nativo: o navegador trata do foco, da tecla Esc e de bloquear
// a página por trás. Setas do teclado, botões e deslizar com o dedo mudam de imagem.
const props = defineProps<{ images: OpportunityImage[]; title: string }>()

const dialog = ref<HTMLDialogElement>()
const index = ref<number | null>(null)
const direction = ref<'next' | 'prev'>('next')
const current = computed(() => (index.value === null ? null : props.images[index.value]))

function open(i: number) {
  index.value = i
  if (!dialog.value?.open) dialog.value?.showModal()
}

function go(step: 1 | -1) {
  if (index.value === null || props.images.length < 2) return
  direction.value = step === 1 ? 'next' : 'prev'
  index.value = (index.value + step + props.images.length) % props.images.length
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') go(1)
  if (event.key === 'ArrowLeft') go(-1)
}

// Fechar com Esc ou com o botão: o <dialog> avisa com o evento "close"
function onClose() {
  index.value = null
}

// Clique no fundo escuro (fora da imagem) fecha
function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) dialog.value?.close()
}

// Deslizar com o dedo: mais de 50 px na horizontal muda de imagem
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
  <div class="gallery">
    <ul class="gallery__grid" :class="{ 'gallery__grid--single': images.length === 1 }">
      <li v-for="(image, i) in images" :key="image.id">
        <button
          type="button"
          class="gallery__thumb"
          :aria-label="`Ver a fotografia ${i + 1} de ${images.length} em tamanho grande`"
          @click="open(i)"
        >
          <img :src="image.dataUrl" alt="" decoding="async" draggable="false" />
        </button>
      </li>
    </ul>

    <dialog
      ref="dialog"
      class="gallery-box"
      :aria-label="`Fotografias: ${title}`"
      @close="onClose"
      @click="onBackdrop"
      @keydown="onKeydown"
    >
      <div v-if="current && index !== null" class="gallery-box__inner">
        <button type="button" class="gallery-box__close" aria-label="Fechar" @click="dialog?.close()">
          <AppIcon name="x" :size="22" />
        </button>

        <div class="gallery-box__stage" @pointerdown="onPointerDown" @pointerup="onPointerUp">
          <Transition :name="`slide-${direction}`" mode="out-in">
            <img
              :key="current.id"
              :src="current.dataUrl"
              :alt="`${title} (${index + 1} de ${images.length})`"
              class="gallery-box__img"
              draggable="false"
            />
          </Transition>

          <template v-if="images.length > 1">
            <button type="button" class="gallery-box__nav gallery-box__nav--prev" aria-label="Fotografia anterior" @click="go(-1)">
              <AppIcon name="chevron-left" :size="26" />
            </button>
            <button type="button" class="gallery-box__nav gallery-box__nav--next" aria-label="Fotografia seguinte" @click="go(1)">
              <AppIcon name="chevron-right" :size="26" />
            </button>
          </template>
        </div>

        <p class="gallery-box__caption" aria-live="polite">
          <strong>{{ title }}</strong>
          <span class="gallery-box__count">{{ index + 1 }} / {{ images.length }}</span>
        </p>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.gallery__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Só uma imagem: mostra-se maior, em vez de uma miniatura sozinha */
.gallery__grid--single {
  grid-template-columns: minmax(0, 420px);
}

.gallery__thumb {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--kc-mint);
  overflow: hidden;
  cursor: zoom-in;
}

.gallery__thumb img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition: scale var(--dur-slow) var(--ease-out);
}

.gallery__thumb:hover img,
.gallery__thumb:focus-visible img {
  scale: 1.04;
}

.gallery__thumb:focus-visible {
  outline: 2px solid var(--kc-forest);
  outline-offset: 2px;
}

.gallery-box {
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
.gallery-box[open] {
  animation: kc-pop-in 0.35s var(--ease-out);
}

.gallery-box::backdrop {
  background: rgb(15 25 20 / 0.82);
  backdrop-filter: blur(4px);
  animation: kc-fade-in 0.3s var(--ease);
}

.gallery-box__inner {
  position: relative;
  display: grid;
}

.gallery-box__stage {
  position: relative;
  display: grid;
  place-items: center;
  height: min(75dvh, 760px);
  background: #111916;
  touch-action: pan-y;
  overflow: hidden;
}

.gallery-box__img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
}

.gallery-box__close {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  z-index: 2;
}

.gallery-box__close,
.gallery-box__nav {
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

.gallery-box__close:hover,
.gallery-box__nav:hover {
  background: rgb(0 0 0 / 0.8);
}

.gallery-box__close:active,
.gallery-box__nav:active {
  scale: 0.92;
}

.gallery-box__nav {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
}

.gallery-box__nav--prev {
  left: var(--space-3);
}

.gallery-box__nav--next {
  right: var(--space-3);
}

.gallery-box__caption {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
}

.gallery-box__caption strong {
  font-family: var(--font-display);
  font-weight: 600;
}

.gallery-box__count {
  color: rgb(255 255 255 / 0.7);
  font-variant-numeric: tabular-nums;
}

/* A imagem seguinte entra pelo lado para onde se navega */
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
