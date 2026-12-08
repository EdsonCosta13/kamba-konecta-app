<script setup lang="ts">
import type { ApplicationStatus, MyApplication } from '#shared/types'
import { APPLICATION_STATUS } from '#shared/utils/catalog'

definePageMeta({ layout: 'dashboard', middleware: ['auth', 'voluntario'] })
useSeoMeta({ title: 'As minhas candidaturas' })

const { sessionExpired } = useAuth()

const { data: applications, error, refresh } = await useFetch<MyApplication[]>('/api/me/applications', {
  default: () => [],
})
if (apiStatus(error.value) === 401) await sessionExpired()

type Filter = 'activas' | 'concluidas' | 'todas'
const filters: { value: Filter; label: string; statuses: ApplicationStatus[] | null }[] = [
  { value: 'activas', label: 'Activas', statuses: ['pendente', 'confirmada'] },
  { value: 'concluidas', label: 'Concluídas', statuses: ['concluida'] },
  { value: 'todas', label: 'Todas', statuses: null },
]
const filter = ref<Filter>('activas')

const countFor = (statuses: ApplicationStatus[] | null) =>
  (applications.value ?? []).filter((a) => !statuses || statuses.includes(a.status)).length

const visible = computed(() => {
  const statuses = filters.find((f) => f.value === filter.value)?.statuses ?? null
  return (applications.value ?? []).filter((a) => !statuses || statuses.includes(a.status))
})

const busy = ref<string | null>(null)
const actionError = ref('')

// Pendentes e confirmadas podem ser canceladas; a vaga fica livre (RN-31, RN-39)
async function cancel(application: MyApplication) {
  if (!confirm(`Cancelar a candidatura a "${application.opportunity.title}"? A vaga fica livre para outra pessoa.`)) return
  busy.value = application.id
  actionError.value = ''
  try {
    const updated = await $fetch<MyApplication>(`/api/applications/${application.id}/cancel`, { method: 'POST' })
    applications.value = (applications.value ?? []).map((a) => (a.id === updated.id ? updated : a))
  } catch (err) {
    if (apiStatus(err) === 401) return sessionExpired()
    // 409 "Não é possível cancelar: a candidatura está concluída": a organização mudou-a entretanto
    actionError.value = apiErrorMessage(err)
    if (apiStatus(err) === 409) await refresh()
  } finally {
    busy.value = null
  }
}
</script>

<template>
  <div class="page">
    <header class="page__head">
      <h1>As minhas candidaturas</h1>
      <p class="muted">Acompanha o estado de cada candidatura. Podes cancelar as que ainda não foram concluídas.</p>
    </header>

    <div class="tabs" role="group" aria-label="Filtrar candidaturas">
      <button
        v-for="f in filters"
        :key="f.value"
        type="button"
        class="tab"
        :aria-pressed="filter === f.value"
        @click="filter = f.value"
      >
        {{ f.label }} <span class="tab__count">{{ countFor(f.statuses) }}</span>
      </button>
    </div>

    <p v-if="error" class="page__error" role="alert">{{ apiErrorMessage(error) }}</p>
    <p v-if="actionError" class="page__error" role="alert">{{ actionError }}</p>

    <BaseCard v-if="visible.length" :padded="false">
      <ul class="list">
        <li v-for="application in visible" :key="application.id" class="list__item">
          <span class="list__date" :class="{ 'list__date--past': hasTakenPlace(application.opportunity) }">
            <strong>{{ formatDate(application.opportunity.date, { weekday: undefined, month: undefined }) }}</strong>
            <small>{{ formatDate(application.opportunity.date, { weekday: undefined, day: undefined }) }}</small>
          </span>
          <div class="list__info">
            <NuxtLink :to="`/oportunidades/${application.opportunity.id}`">{{ application.opportunity.title }}</NuxtLink>
            <small>{{ application.opportunity.organization.name }} · {{ application.opportunity.municipality }}, {{ application.opportunity.province }}</small>
            <small v-if="application.status === 'concluida'">
              <AppIcon name="clock" :size="14" />{{ application.hours }} {{ application.hours === 1 ? 'hora' : 'horas' }} de voluntariado
            </small>
            <small v-if="application.message" class="list__message">"{{ application.message }}"</small>
          </div>
          <div class="list__actions">
            <BaseBadge :tone="APPLICATION_STATUS[application.status].tone">
              {{ APPLICATION_STATUS[application.status].label }}
            </BaseBadge>
            <BaseButton
              v-if="application.status === 'pendente' || application.status === 'confirmada'"
              variant="ghost"
              size="sm"
              :loading="busy === application.id"
              @click="cancel(application)"
            >
              Cancelar
            </BaseButton>
          </div>
        </li>
      </ul>
    </BaseCard>

    <div v-else class="page__empty">
      <p v-if="filter === 'concluidas'">Ainda não tens participações concluídas.</p>
      <p v-else>Não tens candidaturas {{ filter === 'activas' ? 'activas' : '' }} de momento.</p>
      <BaseButton to="/oportunidades" variant="outline" size="sm">Encontrar uma oportunidade</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-5);
  max-width: 1120px;
}

.page__head {
  display: grid;
  gap: var(--space-2);
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.page__head h1 {
  font-size: var(--text-3xl);
}

.page__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
}

.page__empty {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  padding: var(--space-5);
  border: 2px dashed var(--kc-mint-strong);
  border-radius: var(--radius-lg);
  color: var(--color-text-muted);
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 1rem;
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
    color var(--dur-base) var(--ease);
}

.tab:hover {
  border-color: var(--kc-teal);
}

.tab[aria-pressed='true'] {
  border-color: var(--kc-forest);
  background: var(--kc-forest);
  color: var(--kc-white);
}

.tab__count {
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.list__item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
}

.list__item + .list__item {
  border-top: 1px solid var(--color-border);
}

.list__date {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 60px;
  height: 64px;
  border-radius: var(--radius-md);
  background: var(--kc-mint);
  color: var(--kc-forest);
  line-height: 1.1;
}

.list__date--past {
  background: #eeece6;
  color: var(--color-text-muted);
}

.list__date strong {
  font-family: var(--font-display);
  font-size: var(--text-xl);
}

.list__date small {
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
}

.list__info {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.list__info a {
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-primary);
}

.list__info small {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
}

.list__message {
  font-style: italic;
}

.list__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

@media (max-width: 560px) {
  .list__item {
    flex-wrap: wrap;
  }
}
</style>
