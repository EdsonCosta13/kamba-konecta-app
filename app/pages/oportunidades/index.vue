<script setup lang="ts">
import { CATEGORIES, PROVINCES } from '#shared/utils/catalog'

useSeoMeta({
  title: 'Oportunidades',
  description: 'Encontra oportunidades de voluntariado e acção social perto de ti.',
})

const route = useRoute()
const router = useRouter()

// Os filtros vivem no URL (?q=&categoria=&provincia=&mes=) para poderem ser partilhados.
const search = ref(String(route.query.q ?? ''))
const category = ref(String(route.query.categoria ?? ''))
const province = ref(String(route.query.provincia ?? ''))
const month = ref(String(route.query.mes ?? ''))

const debouncedSearch = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => (debouncedSearch.value = value), 300)
})

watch([debouncedSearch, category, province, month], ([q, categoria, provincia, mes]) => {
  router.replace({
    query: {
      ...(q ? { q } : {}),
      ...(categoria ? { categoria } : {}),
      ...(provincia ? { provincia } : {}),
      ...(mes ? { mes } : {}),
    },
  })
})

const [{ data: opportunities, status }, { data: facets }] = await Promise.all([
  useFetch('/api/opportunities', { query: { q: debouncedSearch, category, province, month } }),
  useFetch('/api/facets'),
])

const provinceOptions = PROVINCES.map((p) => ({ value: p, label: p }))
const monthOptions = computed(() =>
  (facets.value?.months ?? []).map((m) => ({ value: m.value, label: formatMonth(m.value) })),
)
const hasFilters = computed(() => !!(search.value || category.value || province.value || month.value))
const count = computed(() => opportunities.value?.length ?? 0)

function clearFilters() {
  search.value = ''
  debouncedSearch.value = ''
  category.value = ''
  province.value = ''
  month.value = ''
}
</script>

<template>
  <div>
    <section class="page-head">
      <div class="container">
        <span class="eyebrow">Oportunidades</span>
        <h1>Encontra onde o teu tempo faz falta</h1>
        <p class="page-head__lead">
          Acções pontuais ou compromissos regulares, em várias províncias de Angola. Filtra por causa e localização.
        </p>

        <form class="filters" role="search" @submit.prevent>
          <BaseInput
            v-model="search"
            label="Pesquisar oportunidades"
            hide-label
            type="search"
            icon="search"
            placeholder="Pesquisar por título, organização ou bairro…"
            class="filters__search"
          />
          <BaseSelect
            v-model="province"
            label="Província"
            hide-label
            placeholder="Todas as províncias"
            :options="provinceOptions"
            class="filters__province"
          />
          <BaseSelect
            v-model="month"
            label="Quando"
            hide-label
            placeholder="Qualquer data"
            :options="monthOptions"
            class="filters__month"
          />
        </form>

        <div class="chips" role="group" aria-label="Filtrar por causa">
          <button type="button" class="chip" :aria-pressed="category === ''" @click="category = ''">Todas</button>
          <button
            v-for="cat in CATEGORIES"
            :key="cat.slug"
            type="button"
            class="chip"
            :aria-pressed="category === cat.slug"
            @click="category = category === cat.slug ? '' : cat.slug"
          >
            <AppIcon :name="cat.icon" :size="16" />
            {{ cat.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="section results">
      <div class="container">
        <div class="results__bar">
          <p aria-live="polite">
            <Transition name="kc-bump" mode="out-in">
              <strong :key="count" class="results__count">{{ count }}</strong>
            </Transition>
            {{ count === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas' }}
          </p>
          <Transition name="kc-fade">
            <BaseButton v-if="hasFilters" variant="ghost" size="sm" @click="clearFilters">
              <AppIcon name="x" :size="16" /> Limpar filtros
            </BaseButton>
          </Transition>
        </div>

        <!-- Ao filtrar, os cartões que ficam deslizam para o novo lugar e os novos entram em cascata -->
        <Transition name="kc-fade" mode="out-in">
          <TransitionGroup
            v-if="count"
            key="grid"
            tag="div"
            name="kc-list"
            class="grid grid--3 results__grid"
            :class="{ 'results--loading': status === 'pending' }"
          >
            <OpportunityCard
              v-for="(opp, i) in opportunities"
              :key="opp.id"
              :opportunity="opp"
              :style="{ '--i': i }"
            />
          </TransitionGroup>

          <div v-else key="empty" class="empty">
            <span class="empty__icon"><AppIcon name="search" :size="28" /></span>
            <h2>Nenhuma oportunidade encontrada</h2>
            <p class="muted">Experimenta outra causa ou província, ou limpa os filtros para ver tudo.</p>
            <BaseButton variant="outline" @click="clearFilters">Ver todas as oportunidades</BaseButton>
          </div>
        </Transition>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-head {
  padding-block: var(--space-7) var(--space-6);
  background: var(--kc-mint);
}

/* Título, texto, pesquisa e causas entram em cascata */
.page-head .container > * {
  --kc-rise: 10px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.page-head .container > :nth-child(2) { animation-delay: 0.05s; }
.page-head .container > :nth-child(3) { animation-delay: 0.1s; }
.page-head .container > :nth-child(4) { animation-delay: 0.15s; }
.page-head .container > :nth-child(5) { animation-delay: 0.2s; }

.page-head h1 {
  margin-top: var(--space-2);
  font-size: var(--text-3xl);
}

.page-head__lead {
  max-width: 620px;
  margin-top: var(--space-3);
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}

.filters {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-6);
}

@media (min-width: 768px) {
  .filters {
    grid-template-columns: 1fr 220px 220px;
  }
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-4);
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem;
  border: 1.5px solid var(--kc-mint-strong);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color var(--dur-base) var(--ease),
    border-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease),
    scale var(--dur-fast) var(--ease);
}

.chip:hover {
  border-color: var(--kc-teal);
  color: var(--kc-forest);
}

.chip:active {
  scale: 0.95;
  transition-duration: 60ms;
}

.chip[aria-pressed='true'] {
  border-color: var(--kc-forest);
  background: var(--kc-forest);
  color: var(--kc-white);
}

/* O ícone da causa escolhida dá um pequeno salto */
.chip[aria-pressed='true'] svg {
  animation: kc-pop 0.4s var(--ease-spring);
}

.results {
  padding-top: var(--space-6);
}

.results__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  min-height: 40px;
  margin-bottom: var(--space-5);
  color: var(--color-text-muted);
}

.results__bar strong {
  color: var(--color-primary);
}

.results__count {
  display: inline-block;
  min-width: 1ch;
  font-variant-numeric: tabular-nums;
}

.results__grid {
  transition: opacity var(--dur-base) var(--ease);
}

/* Enquanto chegam os novos resultados, os actuais ficam esbatidos */
.results--loading {
  opacity: 0.55;
}

.empty {
  display: grid;
  justify-items: center;
  gap: var(--space-3);
  padding: var(--space-8) var(--space-4);
  text-align: center;
  border: 2px dashed var(--kc-mint-strong);
  border-radius: var(--radius-xl);
}

.empty h2 {
  font-size: var(--text-xl);
}

.empty__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
  animation: kc-pop 0.5s var(--ease-spring) 0.1s backwards;
}
</style>
