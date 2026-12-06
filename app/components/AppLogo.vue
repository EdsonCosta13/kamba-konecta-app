<script setup lang="ts">
// Logótipo oficial Kamba Konecta.
// As imagens .webp foram geradas a partir de assets/images/LogoKambaConnect.jpeg
// (recortadas e com fundo transparente).
//
//   <AppLogo />                  logótipo completo, para fundos claros
//   <AppLogo variant="badge" />  dentro de um selo claro, para fundos escuros
//                                (o verde do "K" não contrasta com o verde floresta)
//   <AppLogo mark />             só o símbolo "K"
import logoUrl from '~/assets/images/logo-kamba-konecta.webp'
import markUrl from '~/assets/images/logo-kamba-konecta-simbolo.webp'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'badge'
    mark?: boolean
    height?: number
    /** Texto alternativo; use "" quando o logótipo for decorativo. */
    alt?: string
  }>(),
  { variant: 'default', mark: false, height: 44, alt: undefined },
)

const { brand } = useAppConfig()

// Proporções (largura / altura) das imagens geradas
const RATIO = { logo: 392 / 160, mark: 257 / 360 }

const src = computed(() => (props.mark ? markUrl : logoUrl))
const width = computed(() => Math.round(props.height * (props.mark ? RATIO.mark : RATIO.logo)))
</script>

<template>
  <span class="logo" :class="{ 'logo--badge': variant === 'badge' }" :style="{ '--logo-h': `${height}px` }">
    <img
      :src="src"
      :alt="alt ?? brand.name"
      :width="width"
      :height="height"
      class="logo__img"
      decoding="async"
    />
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  width: fit-content; /* não esticar dentro de grelhas/flex */
  line-height: 0;
}

.logo__img {
  display: block;
  width: auto;
  max-width: none;
  height: var(--logo-h);
}

.logo--badge {
  padding: 0.55rem 0.9rem;
  border-radius: var(--radius-md);
  background: var(--kc-cream);
  box-shadow: 0 2px 10px rgb(0 0 0 / 0.12);
}
</style>
