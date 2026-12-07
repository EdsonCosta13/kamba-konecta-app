<script setup lang="ts">
import type { ApplicationStatus, Opportunity, ReceivedApplication } from '#shared/types'
import { APPLICATION_STATUS } from '#shared/utils/catalog'

definePageMeta({ layout: 'dashboard', middleware: ['auth', 'organizacao'] })

const route = useRoute()
const id = String(route.params.id)
const { sessionExpired } = useAuth()
const { getCategory } = useCatalog()

const [
  { data: opportunity, error: opportunityError, refresh: refreshOpportunity },
  { data: applications, error, refresh: refreshApplications },
] = await Promise.all([
  useFetch<Opportunity>(`/api/opportunities/${id}`),
  // A API responde 404 às candidaturas de uma oportunidade de outra organização (RN-26)
  useFetch<ReceivedApplication[]>(`/api/opportunities/${id}/applications`, { default: () => [] }),
])

if (apiStatus(error.value) === 401) await sessionExpired()
else if (error.value || opportunityError.value || !opportunity.value) {
  throw pageError(error.value ?? opportunityError.value, 'Oportunidade não encontrada')
}

const opp = computed(() => opportunity.value!)
useSeoMeta({ title: () => `Candidaturas: ${opp.value.title}` })

const category = computed(() => getCategory(opp.value.category))
const past = computed(() => hasTakenPlace(opp.value))
// Numa acção pontual, só se conclui a participação a partir do dia dela (RN-41)
const canComplete = computed(() => opp.value.commitment === 'recorrente' || opp.value.date <= todayInAngola())

// As que pedem uma decisão primeiro; dentro de cada estado, por ordem de chegada
const ORDER: ApplicationStatus[] = ['pendente', 'confirmada', 'concluida', 'recusada', 'cancelada']
const sorted = computed(() =>
  [...(applications.value ?? [])].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)),
)
const counts = computed(() =>
  ORDER.map((status) => ({ status, count: (applications.value ?? []).filter((a) => a.status === status).length })).filter(
    (c) => c.count > 0,
  ),
)

const hours = reactive<Record<string, string>>({})
const busy = ref<string | null>(null)
const actionError = ref('')

type Action = 'confirm' | 'reject' | 'complete'

async function review(application: ReceivedApplication, action: Action) {
  if (action === 'reject' && !confirm(`Recusar a candidatura de ${application.volunteer.name}? A vaga fica livre.`)) return

  let body: { hours: number } | undefined
  if (action === 'complete') {
    const value = Number(hours[application.id])
    if (!Number.isInteger(value) || value < 1 || value > 1000) {
      actionError.value = `Indica as horas que ${application.volunteer.name} fez: um número inteiro de 1 a 1000.`
      return
    }
    body = { hours: value }
  }

  busy.value = `${application.id}:${action}`
  actionError.value = ''
  try {
    const updated = await $fetch<ReceivedApplication>(`/api/applications/${application.id}/${action}`, {
      method: 'POST',
      body,
    })
    applications.value = (applications.value ?? []).map((a) => (a.id === updated.id ? updated : a))
    // Recusar liberta uma vaga
    if (action === 'reject') await refreshOpportunity()
  } catch (err) {
    if (apiStatus(err) === 401) return sessionExpired()
    // 409: o estado mudou entretanto (o voluntário cancelou, por exemplo), ou a acção ainda não aconteceu
    actionError.value = apiErrorMessage(err)
    if (apiStatus(err) === 409) await Promise.all([refreshApplications(), refreshOpportunity()])
  } finally {
    busy.value = null
  }
}

const deleting = ref(false)

// Só sem voluntários inscritos (RN-25); a API confirma-o no próprio DELETE
async function remove() {
  if (!confirm(`Apagar "${opp.value.title}"? Esta acção não se pode desfazer.`)) return
  deleting.value = true
  actionError.value = ''
  try {
    await $fetch(`/api/opportunities/${id}`, { method: 'DELETE' })
    await navigateTo('/painel')
  } catch (err) {
    if (apiStatus(err) === 401) return sessionExpired()
    actionError.value = apiErrorMessage(err)
    await refreshOpportunity()
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page">
    <header class="page__head">
      <NuxtLink to="/painel" class="page__back"><AppIcon name="arrow-left" :size="16" /> Voltar ao painel</NuxtLink>
      <div class="page__tags">
        <BaseBadge tone="primary"><AppIcon :name="category.icon" :size="14" /> {{ category.label }}</BaseBadge>
        <BaseBadge tone="neutral">{{ opp.commitment === 'recorrente' ? 'Recorrente' : 'Pontual' }}</BaseBadge>
        <BaseBadge v-if="past" tone="neutral">Decorreu</BaseBadge>
      </div>
      <h1>{{ opp.title }}</h1>
      <ul class="page__meta">
        <li><AppIcon name="calendar" :size="16" />{{ formatDate(opp.date, { weekday: 'long', month: 'long', year: 'numeric' }) }}</li>
        <li><AppIcon name="clock" :size="16" />{{ opp.schedule }}</li>
        <li><AppIcon name="map-pin" :size="16" />{{ opp.municipality }}, {{ opp.province }}</li>
        <li><AppIcon name="users" :size="16" />{{ opp.spotsTaken }} de {{ opp.spots }} vagas ocupadas</li>
      </ul>
      <div class="page__actions">
        <BaseButton :to="`/oportunidades/${opp.id}`" variant="outline" size="sm">
          <AppIcon name="external" :size="14" /> Ver página pública
        </BaseButton>
        <BaseButton :to="`/painel/oportunidades/${opp.id}/editar`" variant="secondary" size="sm">Editar</BaseButton>
        <BaseButton variant="ghost" size="sm" :disabled="opp.spotsTaken > 0" :loading="deleting" @click="remove">
          Apagar
        </BaseButton>
      </div>
      <p v-if="opp.spotsTaken > 0" class="page__hint">
        Só podes apagar uma oportunidade sem voluntários inscritos: recusa primeiro as candidaturas activas.
      </p>
    </header>

    <p v-if="actionError" class="page__error" role="alert">{{ actionError }}</p>

    <section class="applications">
      <div class="applications__head">
        <h2>Candidaturas</h2>
        <p v-if="counts.length" class="muted">
          <template v-for="(c, i) in counts" :key="c.status">
            {{ i ? ' · ' : '' }}{{ c.count }} {{ APPLICATION_STATUS[c.status].label.toLowerCase() }}{{ c.count === 1 ? '' : 's' }}
          </template>
        </p>
      </div>

      <BaseCard v-if="sorted.length" :padded="false">
        <ul class="list">
          <li v-for="application in sorted" :key="application.id" class="list__item">
            <span class="list__avatar" aria-hidden="true">{{ initials(application.volunteer.name) }}</span>
            <div class="list__info">
              <strong>{{ application.volunteer.name }}</strong>
              <a :href="`mailto:${application.volunteer.email}`">{{ application.volunteer.email }}</a>
              <small>Candidatura de {{ formatInstant(application.createdAt) }}</small>
              <p v-if="application.message" class="list__message">"{{ application.message }}"</p>
            </div>

            <div class="list__actions">
              <BaseBadge :tone="APPLICATION_STATUS[application.status].tone">
                {{ APPLICATION_STATUS[application.status].label }}
                <template v-if="application.status === 'concluida'"> · {{ application.hours }} h</template>
              </BaseBadge>

              <template v-if="application.status === 'pendente'">
                <BaseButton
                  variant="secondary"
                  size="sm"
                  :loading="busy === `${application.id}:confirm`"
                  @click="review(application, 'confirm')"
                >
                  <AppIcon name="check" :size="14" /> Confirmar
                </BaseButton>
              </template>

              <form
                v-if="application.status === 'confirmada'"
                class="complete"
                @submit.prevent="review(application, 'complete')"
              >
                <label :for="`horas-${application.id}`" class="sr-only">Horas feitas por {{ application.volunteer.name }}</label>
                <input
                  :id="`horas-${application.id}`"
                  v-model="hours[application.id]"
                  type="number"
                  min="1"
                  max="1000"
                  placeholder="Horas"
                  class="complete__hours"
                  :disabled="!canComplete"
                />
                <BaseButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  :disabled="!canComplete"
                  :loading="busy === `${application.id}:complete`"
                >
                  Concluir
                </BaseButton>
              </form>

              <BaseButton
                v-if="application.status === 'pendente' || application.status === 'confirmada'"
                variant="ghost"
                size="sm"
                :loading="busy === `${application.id}:reject`"
                @click="review(application, 'reject')"
              >
                Recusar
              </BaseButton>
            </div>
          </li>
        </ul>
      </BaseCard>
      <div v-else class="page__empty">
        <p>Ainda não há candidaturas a esta oportunidade.</p>
      </div>

      <p v-if="!canComplete && applications?.some((a) => a.status === 'confirmada')" class="page__hint">
        Vais poder concluir as participações e registar as horas a partir do dia da actividade.
      </p>
    </section>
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
  gap: var(--space-3);
  justify-items: start;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.page__head h1 {
  font-size: var(--text-3xl);
}

.page__back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
}

.page__tags,
.page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.page__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
}

.page__meta li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.page__meta li::first-letter {
  text-transform: uppercase;
}

.page__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.page__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
}

.page__empty {
  padding: var(--space-5);
  border: 2px dashed var(--kc-mint-strong);
  border-radius: var(--radius-lg);
  color: var(--color-text-muted);
}

.applications {
  display: grid;
  gap: var(--space-4);
}

.applications__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
}

.applications__head h2 {
  font-size: var(--text-xl);
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.list__item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
}

.list__item + .list__item {
  border-top: 1px solid var(--color-border);
}

.list__avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
  font-family: var(--font-display);
  font-weight: 700;
}

.list__info {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.list__info strong {
  font-family: var(--font-display);
}

.list__info a {
  font-size: var(--text-sm);
  overflow-wrap: anywhere;
}

.list__info small {
  color: var(--color-text-muted);
}

.list__message {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  font-style: italic;
}

.list__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.complete {
  display: flex;
  gap: var(--space-2);
}

.complete__hours {
  width: 88px;
  padding: 0.4rem 0.6rem;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font: inherit;
  font-size: var(--text-sm);
}

.complete__hours:focus {
  outline: none;
  border-color: var(--color-secondary);
  box-shadow: 0 0 0 4px rgb(52 132 119 / 0.15);
}

@media (max-width: 640px) {
  .list__item {
    flex-wrap: wrap;
  }

  .list__actions {
    justify-content: flex-start;
  }
}
</style>
