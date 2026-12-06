<script setup lang="ts">
import type { Opportunity } from '#shared/types'
import { getCategory } from '#shared/utils/catalog'

const props = defineProps<{ opportunity: Opportunity }>()

const category = computed(() => getCategory(props.opportunity.category))
const left = computed(() => spotsLeft(props.opportunity.spots, props.opportunity.spotsTaken))
const filled = computed(() => Math.round((props.opportunity.spotsTaken / props.opportunity.spots) * 100))
const tone = computed(() => categoryTone(props.opportunity.category))
const photo = computed(() => categoryPhoto(props.opportunity.category))

// Faixa colorida partilhada com o cabeçalho do detalhe (ver useActiveOpportunity).
const activeId = useActiveOpportunity()
const band = ref<HTMLElement>()
const bandStyle = computed(() =>
  activeId.value === props.opportunity.id ? `view-transition-name: ${OPPORTUNITY_HERO}` : undefined,
)

function onOpen() {
  // O nome tem de estar só nesta faixa no momento em que o navegador "fotografa" a página.
  // Muda-se já no DOM, sem esperar pelo Vue, que só actualizaria depois.
  document
    .querySelectorAll<HTMLElement>('.opp__band')
    .forEach((el) => el.style.removeProperty('view-transition-name'))
  band.value?.style.setProperty('view-transition-name', OPPORTUNITY_HERO)
  activeId.value = props.opportunity.id
}
</script>

<template>
  <BaseCard as="article" :padded="false" interactive class="opp">
    <!-- Fotografia da causa com um véu na cor da causa; o ícone fica num círculo -->
    <div ref="band" class="opp__band" :class="`opp__band--${tone}`" :style="bandStyle">
      <MediaPhoto :photo="photo" sizes="(min-width: 960px) 380px, (min-width: 600px) 50vw, 100vw" class="opp__photo" />
      <span class="opp__icon"><AppIcon :name="category.icon" :size="20" /></span>
    </div>

    <div class="opp__body">
      <div class="opp__tags">
        <BaseBadge :tone="tone === 'accent' ? 'accent' : tone === 'secondary' ? 'secondary' : 'primary'">
          {{ category.label }}
        </BaseBadge>
        <BaseBadge tone="neutral">{{ opportunity.commitment === 'recorrente' ? 'Recorrente' : 'Pontual' }}</BaseBadge>
      </div>

      <h3 class="opp__title">
        <NuxtLink :to="`/oportunidades/${opportunity.id}`" class="opp__link" @click="onOpen">
          {{ opportunity.title }}
        </NuxtLink>
      </h3>
      <p class="opp__summary">{{ opportunity.summary }}</p>

      <ul class="opp__meta">
        <li><AppIcon name="calendar" :size="16" />{{ formatDate(opportunity.date) }}</li>
        <li><AppIcon name="map-pin" :size="16" />{{ opportunity.municipality }}, {{ opportunity.province }}</li>
      </ul>

      <div class="opp__footer">
        <span class="opp__org">
          <span class="opp__avatar" aria-hidden="true">{{ opportunity.organization.initials }}</span>
          {{ opportunity.organization.name }}
        </span>
        <span class="opp__spots" :class="{ 'opp__spots--full': left === 0 }">
          {{ left === 0 ? 'Esgotado' : `${left} vagas` }}
        </span>
      </div>
      <div
        class="opp__progress"
        role="progressbar"
        :aria-valuenow="filled"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`${filled}% das vagas preenchidas`"
      >
        <span :style="{ width: `${filled}%` }" />
      </div>
    </div>
  </BaseCard>
</template>

<style scoped>
.opp {
  display: flex;
  flex-direction: column;
}

.opp__band {
  --tone: var(--kc-forest);
  position: relative;
  display: flex;
  align-items: flex-end;
  height: 148px;
  padding: var(--space-4) var(--space-5);
  overflow: hidden;
  color: var(--kc-white);
  background: var(--tone);
  /* Cantos próprios: na transição para o detalhe a faixa é "fotografada" sem o cartão */
  border-radius: calc(var(--radius-lg) - 1px) calc(var(--radius-lg) - 1px) 0 0;
}

.opp__band--primary { --tone: var(--kc-forest); }
.opp__band--secondary { --tone: var(--kc-teal-dark); }
.opp__band--accent { --tone: #8a5a12; }

.opp__photo {
  position: absolute;
  inset: 0;
  transition: scale 0.8s var(--ease-out);
}

/* Véu na cor da causa, mais forte em baixo (onde fica o ícone) */
.opp__band::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, color-mix(in srgb, var(--tone) 85%, transparent), color-mix(in srgb, var(--tone) 15%, transparent) 70%);
  pointer-events: none;
}

.opp__icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.92);
  color: var(--tone);
  box-shadow: var(--shadow-sm);
  transition: rotate 0.5s var(--ease-spring), scale 0.5s var(--ease-spring);
}

/* Ao passar o rato, a fotografia aproxima-se devagar e o ícone dá um pequeno salto */
.opp:hover .opp__photo,
.opp:focus-within .opp__photo {
  scale: 1.06;
}

.opp:hover .opp__icon,
.opp:focus-within .opp__icon {
  rotate: -8deg;
  scale: 1.08;
}

.opp__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5);
}

.opp__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.opp__title {
  font-size: var(--text-lg);
  line-height: 1.3;
}

.opp__link {
  color: var(--color-primary);
}

/* Torna o cartão inteiro clicável mantendo um único link acessível */
.opp__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.opp__link:focus-visible {
  outline: none;
}

.opp:has(.opp__link:focus-visible) {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.opp__summary {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.opp__meta {
  display: grid;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-sm);
}

.opp__meta li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.opp__meta :deep(svg) {
  color: var(--color-secondary);
}

.opp__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-sm);
}

.opp__org {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  font-weight: 600;
}

.opp__avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
  font-family: var(--font-display);
  font-size: 0.7rem;
  font-weight: 700;
}

.opp__spots {
  flex-shrink: 0;
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-secondary);
}

.opp__spots--full {
  color: var(--color-text-muted);
}

.opp__progress {
  height: 6px;
  border-radius: var(--radius-full);
  background: var(--kc-mint);
  overflow: hidden;
}

.opp__progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--kc-teal), var(--kc-forest));
  /* A barra enche-se quando o cartão aparece */
  transform-origin: left;
  animation: kc-grow-x 1.1s var(--ease-out) 0.25s backwards;
}
</style>
