<script setup lang="ts">
import type { OpportunityFacets } from '#shared/types'
import { CATEGORIES, PROVINCES } from '#shared/utils/catalog'

// <HomeHeroSearch :facets="facets" />
// Barra de pesquisa da página inicial: Onde (província) · Quando (mês) · O quê (causa).
// É um formulário GET normal para /oportunidades: funciona mesmo sem JavaScript. Com
// JavaScript, envia só os campos preenchidos (URL mais limpo) e navega sem recarregar.
const props = defineProps<{ facets?: OpportunityFacets | null }>()

type FieldKey = 'provincia' | 'mes' | 'categoria'

const form = reactive<Record<FieldKey, string>>({ provincia: '', mes: '', categoria: '' })
const uid = useId()

// "Luanda (3)": a contagem ajuda a escolher onde há mais oportunidades
const withCount = (label: string, count?: number) => (count === undefined ? label : `${label} (${count})`)

const fields = computed(() => [
  {
    key: 'provincia' as const,
    label: 'Onde',
    placeholder: 'Todas as províncias',
    options: PROVINCES.map((p) => ({ value: p, label: withCount(p, props.facets?.provinces[p]) })),
  },
  {
    key: 'mes' as const,
    label: 'Quando',
    placeholder: 'Qualquer data',
    options: (props.facets?.months ?? []).map((m) => ({ value: m.value, label: withCount(formatMonth(m.value), m.count) })),
  },
  {
    key: 'categoria' as const,
    label: 'O quê',
    placeholder: 'Todas as causas',
    options: CATEGORIES.map((c) => ({ value: c.slug, label: withCount(c.label, props.facets?.categories[c.slug]) })),
  },
])

function onSubmit() {
  const query = Object.fromEntries(Object.entries(form).filter(([, value]) => value))
  return navigateTo({ path: '/oportunidades', query })
}
</script>

<template>
  <form
    class="search"
    action="/oportunidades"
    method="get"
    role="search"
    aria-label="Pesquisar oportunidades de voluntariado"
    @submit.prevent="onSubmit"
  >
    <div
      v-for="field in fields"
      :key="field.key"
      class="search__field"
      :class="{ 'search__field--set': form[field.key] }"
    >
      <label :for="`${uid}-${field.key}`" class="search__label">{{ field.label }}</label>
      <select :id="`${uid}-${field.key}`" v-model="form[field.key]" :name="field.key" class="search__select">
        <option value="">{{ field.placeholder }}</option>
        <option v-for="opt in field.options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
      <svg class="search__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>

    <button type="submit" class="search__submit">
      <AppIcon name="search" :size="22" />
      <span class="search__submit-text">Pesquisar</span>
    </button>
  </form>
</template>

<style scoped>
/* Telemóvel: cartão com os campos empilhados e botão largo em baixo */
.search {
  display: grid;
  width: min(100%, 880px);
  padding: 8px;
  border-radius: var(--radius-xl);
  background: var(--kc-white);
  box-shadow: 0 24px 60px rgb(0 0 0 / 0.28);
  text-align: left;
}

.search__field {
  position: relative;
  height: 62px;
  border-radius: var(--radius-lg);
  transition: background-color var(--dur-base) var(--ease);
}

/* Separadores finos entre campos; somem junto ao campo realçado */
.search__field + .search__field::before {
  content: '';
  position: absolute;
  left: 20px;
  right: 20px;
  top: 0;
  height: 1px;
  background: var(--color-border);
  transition: opacity var(--dur-base) var(--ease);
}

.search__field:hover,
.search__field:focus-within {
  background: var(--kc-mint);
}

.search__field:hover::before,
.search__field:focus-within::before,
.search__field:hover + .search__field::before,
.search__field:focus-within + .search__field::before {
  opacity: 0;
}

/* O rótulo fica por cima da lista, que ocupa o campo todo: carregar em qualquer ponto abre-a */
.search__label {
  position: absolute;
  top: 11px;
  left: 22px;
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.2;
  color: var(--kc-charcoal);
  pointer-events: none;
}

.search__select {
  width: 100%;
  height: 100%;
  padding: 28px 40px 8px 22px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  text-overflow: ellipsis;
  cursor: pointer;
  appearance: none;
}

.search__select:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: -3px;
}

.search__field--set .search__select {
  color: var(--kc-forest);
  font-weight: 700;
}

.search__chevron {
  position: absolute;
  right: 18px;
  top: 50%;
  translate: 0 -50%;
  color: var(--color-text-muted);
  pointer-events: none;
  transition: rotate var(--dur-base) var(--ease-out);
}

.search__field:focus-within .search__chevron {
  rotate: 180deg;
}

.search__submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: 54px;
  margin-top: 6px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--kc-forest);
  color: var(--kc-white);
  font-family: var(--font-display);
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease),
    scale var(--dur-base) var(--ease-spring),
    box-shadow var(--dur-base) var(--ease-out);
}

.search__submit:hover {
  background: var(--kc-forest-dark);
  box-shadow: 0 10px 22px -8px rgb(32 91 67 / 0.7);
}

.search__submit:active {
  scale: 0.94;
  transition-duration: 60ms;
}

/* Computador: pílula única com os três campos lado a lado e botão redondo, como no hero */
@media (min-width: 760px) {
  .search {
    grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
    align-items: center;
    padding: 6px;
    border-radius: var(--radius-full);
  }

  .search__field {
    height: 64px;
    border-radius: var(--radius-full);
  }

  .search__field + .search__field::before {
    left: 0;
    right: auto;
    top: 16px;
    bottom: 16px;
    width: 1px;
    height: auto;
  }

  .search__label,
  .search__select {
    padding-left: 28px;
  }

  .search__label {
    left: 0;
  }

  .search__submit {
    width: 58px;
    height: 58px;
    margin: 0 0 0 6px;
    border-radius: 50%;
  }

  .search__submit:hover {
    scale: 1.06;
  }

  /* O texto continua lá para leitores de ecrã */
  .search__submit-text {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
}
</style>
