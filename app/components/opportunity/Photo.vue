<script setup lang="ts">
import type { Opportunity } from '#shared/types'

// <OpportunityPhoto :opportunity="opp" sizes="100vw" class="detail-head__photo" />
// A capa da galeria (a primeira imagem que a organização enviou, que a API devolve em base64);
// sem imagens (ou se não carregar), a fotografia da causa.
const props = withDefaults(
  defineProps<{
    opportunity: Pick<Opportunity, 'category' | 'images'>
    sizes?: string
    loading?: 'lazy' | 'eager'
  }>(),
  { sizes: '100vw', loading: 'lazy' },
)

const src = computed(() => props.opportunity.images[0]?.dataUrl ?? null)
const photo = computed(() => categoryPhoto(props.opportunity.category))

const failed = ref(false)
watch(src, () => (failed.value = false))
</script>

<template>
  <!-- alt vazio: o título da oportunidade está ao lado e a organização não descreve a imagem -->
  <img
    v-if="src && !failed"
    :src="src"
    alt=""
    class="opp-photo"
    decoding="async"
    @error="failed = true"
  />
  <MediaPhoto v-else :photo="photo" :sizes="sizes" :loading="loading" />
</template>

<style scoped>
.opp-photo {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: var(--kc-mint);
}
</style>
