<script setup lang="ts">
import type { MediaPhoto } from '~/utils/media'

// <MediaPhoto :photo="getPhoto('educacao-professora')" sizes="(min-width: 960px) 50vw, 100vw" />
// Imagem responsiva (srcset WebP) com largura e altura declaradas, para não "saltar" o
// layout. Fora do ecrã carrega só quando é precisa (loading="lazy").
const props = withDefaults(
  defineProps<{
    photo: MediaPhoto
    sizes?: string
    /** "eager" para a imagem principal do ecrã (ex.: hero) */
    loading?: 'lazy' | 'eager'
    /** Recorta para esta proporção (largura / altura); por defeito, a da fotografia */
    ratio?: number
  }>(),
  { sizes: '100vw', loading: 'lazy', ratio: undefined },
)

// Fade-in só para imagens criadas no navegador (navegação entre páginas).
// Na primeira visita o servidor já envia a imagem, que aparece sem esperar pelo JavaScript.
const nuxtApp = useNuxtApp()
const canFade = import.meta.client && !nuxtApp.isHydrating
const loaded = ref(false)
const img = ref<HTMLImageElement>()

onMounted(() => {
  if (img.value?.complete) loaded.value = true
})

const largest = computed(() => props.photo.widths[props.photo.widths.length - 1]!)
</script>

<template>
  <img
    ref="img"
    class="photo"
    :class="{ 'photo--loading': canFade && !loaded }"
    :src="photoUrl(photo, photo.widths[0])"
    :srcset="photoSrcset(photo)"
    :sizes="sizes"
    :width="largest"
    :height="Math.round(largest / photo.ratio)"
    :alt="photo.alt"
    :loading="loading"
    :fetchpriority="loading === 'eager' ? 'high' : undefined"
    decoding="async"
    :style="{ objectPosition: photo.focus, aspectRatio: ratio ? String(ratio) : undefined }"
    @load="loaded = true"
  />
</template>

<style scoped>
.photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Cor de fundo enquanto a imagem chega */
  background: var(--kc-mint);
  transition: opacity 0.5s var(--ease), scale 0.8s var(--ease-out);
}

.photo--loading {
  opacity: 0;
  scale: 1.03;
}
</style>
