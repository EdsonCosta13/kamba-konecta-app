<script setup lang="ts">
import type { Commitment, Opportunity, OpportunityFacets } from '#shared/types'

useSeoMeta({
  title: 'Oportunidades',
  description: 'Encontra oportunidades de voluntariado e acção social perto de ti.',
})

const route = useRoute()
const router = useRouter()

// Os filtros vivem no URL para poderem ser partilhados:
// ?q=&categoria=&provincia=&mes=&compromisso=&vagas=1&organizacao=
const fromUrl = (value: unknown) => (typeof value === 'string' ? value : '')
const search = ref(fromUrl(route.query.q))
const category = ref(fromUrl(route.query.categoria))
const province = ref(fromUrl(route.query.provincia))
const month = ref(fromUrl(route.query.mes))
const commitment = ref(fromUrl(route.query.compromisso))
const onlyAvailable = ref(route.query.vagas === '1')
// Vem do link "Ver todas as oportunidades" da página de uma oportunidade
const organization = ref(fromUrl(route.query.organizacao))

const debouncedSearch = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => (debouncedSearch.value = value), 300)
})

watch([debouncedSearch, category, province, month, commitment, onlyAvailable, organization], () => {
  router.replace({
    query: {
      ...(debouncedSearch.value ? { q: debouncedSearch.value } : {}),
      ...(category.value ? { categoria: category.value } : {}),
      ...(province.value ? { provincia: province.value } : {}),
      ...(month.value ? { mes: month.value } : {}),
      ...(commitment.value ? { compromisso: commitment.value } : {}),
      ...(onlyAvailable.value ? { vagas: '1' } : {}),
      ...(organization.value ? { organizacao: organization.value } : {}),
    },
  })
})

// Só os filtros preenchidos seguem para a API (/api/opportunities?category=ambiente&limit=13)
const filters = computed(() => {
  const all: Record<string, string> = {
    q: debouncedSearch.value.trim(),
    category: category.value,
    province: province.value,
    month: month.value,
    commitment: commitment.value,
    available: onlyAvailable.value ? 'true' : '',
    organization: organization.value,
  }
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value))
})

// Mostram-se 12 de cada vez. Pede-se sempre mais uma (limit=13): se vier, há mais para carregar.
const PAGE_SIZE = 12

// Pedidos pelo navegador directamente à API (ver usePublicApi)
const api = usePublicApi()
const [{ data: firstPage, status, error }, { data: facets }] = await Promise.all([
  useFetch<Opportunity[]>('/opportunities', {
    ...api.options,
    query: computed(() => ({ ...filters.value, limit: PAGE_SIZE + 1 })),
  }),
  useFetch<OpportunityFacets>('/facets', api.options),
])
// No primeiro carregamento, a lista ainda não chegou: "A carregar…" em vez de "Nenhuma oportunidade"
const loadingFirst = computed(() => !firstPage.value && !error.value)

// As páginas seguintes, pedidas com "Mostrar mais". Mudar um filtro recomeça a lista.
const nextPages = ref<Opportunity[]>([])
const nextPagesHaveMore = ref<boolean | null>(null)
const loadingMore = ref(false)
const moreError = ref('')
watch(firstPage, () => {
  nextPages.value = []
  nextPagesHaveMore.value = null
  moreError.value = ''
})

const opportunities = computed(() => [...(firstPage.value ?? []).slice(0, PAGE_SIZE), ...nextPages.value])
const hasMore = computed(() => nextPagesHaveMore.value ?? (firstPage.value?.length ?? 0) > PAGE_SIZE)
const count = computed(() => opportunities.value.length)

async function loadMore() {
  const requestedFor = firstPage.value
  loadingMore.value = true
  moreError.value = ''
  try {
    const page = await api.fetch<Opportunity[]>('/opportunities', {
      query: { ...filters.value, limit: PAGE_SIZE + 1, offset: count.value },
    })
    // Um filtro mudou entretanto: esta página já não pertence à lista
    if (requestedFor !== firstPage.value) return
    // Uma oportunidade publicada entretanto desloca as seguintes: não se repete nenhuma
    const shown = new Set(opportunities.value.map((o) => o.id))
    nextPages.value = [...nextPages.value, ...page.slice(0, PAGE_SIZE).filter((o) => !shown.has(o.id))]
    nextPagesHaveMore.value = page.length > PAGE_SIZE
  } catch (err) {
    moreError.value = apiErrorMessage(err)
  } finally {
    loadingMore.value = false
  }
}

const { categories, provinces } = useCatalog()
const provinceOptions = computed(() => provinces.value.map((p) => ({ value: p, label: p })))
const monthOptions = computed(() =>
  (facets.value?.months ?? []).map((m) => ({ value: m.value, label: formatMonth(m.value) })),
)
const commitmentOptions: { value: Commitment; label: string }[] = [
  { value: 'pontual', label: 'Pontual' },
  { value: 'recorrente', label: 'Recorrente' },
]
// A API não tem uma rota para uma organização: o nome vem das oportunidades dela
const organizationName = computed(
  () => opportunities.value.find((o) => o.organization.id === organization.value)?.organization.name,
)
const hasFilters = computed(
  () =>
    !!(search.value || category.value || province.value || month.value || commitment.value || organization.value) ||
    onlyAvailable.value,
)

function clearFilters() {
  search.value = ''
  debouncedSearch.value = ''
  category.value = ''
  province.value = ''
  month.value = ''
  commitment.value = ''
  onlyAvailable.value = false
  organization.value = ''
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
          <BaseSelect
            v-model="commitment"
            label="Compromisso"
            hide-label
            placeholder="Qualquer compromisso"
            :options="commitmentOptions"
          />
        </form>

        <div class="chips" role="group" aria-label="Filtrar por causa">
          <button type="button" class="chip" :aria-pressed="category === ''" @click="category = ''">Todas</button>
          <button
            v-for="cat in categories"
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

        <p v-if="organization" class="org-filter">
          <AppIcon name="building" :size="16" />
          <span>Só as oportunidades de <strong>{{ organizationName ?? 'uma organização' }}</strong></span>
          <button type="button" class="org-filter__clear" aria-label="Ver as de todas as organizações" @click="organization = ''">
            <AppIcon name="x" :size="14" />
          </button>
        </p>
      </div>
    </section>

    <section class="section results">
      <div class="container">
        <div class="results__bar">
          <!-- "12+": a API não dá o total de uma pesquisa; o "+" diz que há mais para carregar -->
          <p aria-live="polite">
            <Transition name="kc-bump" mode="out-in">
              <strong :key="`${count}${hasMore}`" class="results__count">{{ count }}{{ hasMore ? '+' : '' }}</strong>
            </Transition>
            {{ count === 1 && !hasMore ? 'oportunidade encontrada' : 'oportunidades encontradas' }}
          </p>
          <div class="results__actions">
            <label class="toggle">
              <input v-model="onlyAvailable" type="checkbox" />
              <span>Só com vagas</span>
            </label>
            <Transition name="kc-fade">
              <BaseButton v-if="hasFilters" variant="ghost" size="sm" @click="clearFilters">
                <AppIcon name="x" :size="16" /> Limpar filtros
              </BaseButton>
            </Transition>
          </div>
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
            <!-- --i recomeça em cada página: as que chegam com "Mostrar mais" também entram em cascata -->
            <OpportunityCard
              v-for="(opp, i) in opportunities"
              :key="opp.id"
              :opportunity="opp"
              :style="{ '--i': i % PAGE_SIZE }"
            />
          </TransitionGroup>

          <div v-else-if="loadingFirst" key="loading" class="empty empty--loading" aria-live="polite">
            <span class="empty__icon"><AppIcon name="search" :size="28" /></span>
            <p class="muted">A carregar as oportunidades…</p>
          </div>

          <div v-else key="empty" class="empty">
            <span class="empty__icon"><AppIcon name="search" :size="28" /></span>
            <template v-if="error">
              <h2>Não foi possível carregar as oportunidades</h2>
              <p class="muted">{{ apiErrorMessage(error) }}</p>
            </template>
            <template v-else>
              <h2>Nenhuma oportunidade encontrada</h2>
              <p class="muted">Experimenta outra causa ou província, ou limpa os filtros para ver tudo.</p>
            </template>
            <BaseButton variant="outline" @click="clearFilters">Ver todas as oportunidades</BaseButton>
          </div>
        </Transition>

        <div v-if="count && (hasMore || moreError)" class="results__more">
          <p v-if="moreError" class="results__error" role="alert">{{ moreError }}</p>
          <BaseButton
            v-if="hasMore"
            variant="outline"
            :loading="loadingMore"
            :disabled="status === 'pending'"
            @click="loadMore"
          >
            Mostrar mais oportunidades
          </BaseButton>
        </div>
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

/* A pesquisa ocupa uma linha; os três filtros ficam lado a lado por baixo dela */
@media (min-width: 768px) {
  .filters {
    grid-template-columns: repeat(3, 1fr);
  }

  .filters__search {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1100px) {
  .filters {
    grid-template-columns: 1fr repeat(3, 200px);
  }

  .filters__search {
    grid-column: auto;
  }
}

.org-filter {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-4);
  padding: 0.4rem 0.5rem 0.4rem 0.9rem;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--kc-forest);
  font-size: var(--text-sm);
}

.org-filter__clear {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 50%;
  background: var(--kc-mint);
  color: inherit;
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease);
}

.org-filter__clear:hover {
  background: var(--kc-mint-strong);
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

.results__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

/* "Só com vagas": uma caixa de selecção com o aspecto dos chips das causas */
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.9rem;
  border: 1.5px solid var(--kc-mint-strong);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease);
}

.toggle:hover,
.toggle:has(:checked) {
  border-color: var(--kc-forest);
  color: var(--kc-forest);
}

.toggle:has(:focus-visible) {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.toggle input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--kc-forest);
}

.results__more {
  display: grid;
  justify-items: center;
  gap: var(--space-3);
  margin-top: var(--space-7);
}

.results__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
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

/* Enquanto a lista chega: o mesmo bloco, sem moldura, a pulsar devagar */
.empty--loading {
  border-color: transparent;
}

.empty--loading .empty__icon {
  animation: kc-loading-pulse 1.2s var(--ease) infinite alternate;
}

@keyframes kc-loading-pulse {
  from { opacity: 0.45; }
  to { opacity: 1; }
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
