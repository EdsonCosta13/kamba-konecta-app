<script setup lang="ts">
import type { DashboardStats, ManagedOpportunity, MyApplication, Opportunity } from '#shared/types'
import { APPLICATION_STATUS } from '#shared/utils/catalog'

definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'O meu painel' })

const { user, isOrganization, sessionExpired } = useAuth()
const forVolunteer = !isOrganization.value

const [stats, upcoming, recommended, managed] = await Promise.all([
  useFetch<DashboardStats>('/api/me/stats'),
  // "Próximas actividades": candidaturas pendentes e confirmadas a oportunidades futuras (RN-56)
  useFetch<MyApplication[]>('/api/me/applications', {
    query: { status: 'pendente,confirmada', upcoming: true },
    immediate: forVolunteer,
    default: () => [],
  }),
  useFetch<Opportunity[]>('/api/me/recommendations', { query: { limit: 3 }, immediate: forVolunteer, default: () => [] }),
  useFetch<ManagedOpportunity[]>('/api/me/opportunities', { immediate: !forVolunteer, default: () => [] }),
])

// A sessão terminou entretanto: entrar outra vez e voltar aqui
if (apiStatus(stats.error.value) === 401) await sessionExpired()

const firstName = computed(() => (isOrganization.value ? user.value?.name : user.value?.name.split(' ')[0]) ?? '')

const statCards = computed(() => {
  const s = stats.data.value
  if (!s) return []
  return s.role === 'organizacao'
    ? [
        { label: 'Oportunidades publicadas', value: s.opportunities, icon: 'building', tone: 'primary' as const },
        { label: 'Voluntários inscritos', value: s.volunteers, icon: 'users', tone: 'secondary' as const },
        { label: 'Horas doadas', value: s.hours, icon: 'clock', tone: 'accent' as const },
      ]
    : [
        {
          label: 'Horas de voluntariado',
          value: s.hours,
          icon: 'clock',
          tone: 'primary' as const,
          hint: s.hoursThisMonth ? `+${s.hoursThisMonth} este mês` : undefined,
        },
        { label: 'Acções concluídas', value: s.completed, icon: 'check', tone: 'secondary' as const },
        { label: 'Candidaturas activas', value: s.active, icon: 'heart', tone: 'accent' as const },
      ]
})

// As da organização: primeiro as que ainda vão acontecer (a mais próxima no topo), depois as passadas
const ownOpportunities = computed(() => {
  const all = managed.data.value ?? []
  const next = all.filter((o) => !hasTakenPlace(o)).sort((a, b) => a.date.localeCompare(b.date))
  const past = all.filter((o) => hasTakenPlace(o)).sort((a, b) => b.date.localeCompare(a.date))
  return [...next, ...past]
})
</script>

<template>
  <div class="panel">
    <header class="panel__head">
      <div>
        <h1>Olá, {{ firstName }} <span class="wave" aria-hidden="true">👋</span></h1>
        <p class="muted">
          {{ isOrganization ? 'Aqui está o resumo das tuas oportunidades.' : 'Obrigado por fazeres parte desta comunidade.' }}
        </p>
      </div>
      <BaseButton v-if="isOrganization" to="/painel/oportunidades/nova" variant="accent">
        <AppIcon name="sparkle" :size="16" /> Publicar oportunidade
      </BaseButton>
      <BaseButton v-else to="/oportunidades" variant="accent">
        <AppIcon name="search" :size="16" /> Explorar oportunidades
      </BaseButton>
    </header>

    <p v-if="stats.error.value" class="panel__error" role="alert">{{ apiErrorMessage(stats.error.value) }}</p>

    <div class="panel__stats">
      <DashboardStatCard v-for="(s, i) in statCards" :key="s.label" v-bind="s" :style="{ '--i': i }" />
    </div>

    <!-- ORGANIZAÇÃO -->
    <section v-if="isOrganization" class="panel__section">
      <h2>As tuas oportunidades</h2>
      <BaseCard v-if="ownOpportunities.length" :padded="false">
        <ul class="agenda">
          <li v-for="(opp, i) in ownOpportunities" :key="opp.id" class="agenda__item" :style="{ '--i': i }">
            <span class="agenda__date" :class="{ 'agenda__date--past': hasTakenPlace(opp) }">
              <strong>{{ formatDate(opp.date, { weekday: undefined, month: undefined }) }}</strong>
              <small>{{ formatDate(opp.date, { weekday: undefined, day: undefined }) }}</small>
            </span>
            <div class="agenda__info">
              <NuxtLink :to="`/painel/oportunidades/${opp.id}`">{{ opp.title }}</NuxtLink>
              <small><AppIcon name="map-pin" :size="14" />{{ opp.municipality }}, {{ opp.province }}</small>
              <small><AppIcon name="users" :size="14" />{{ opp.spotsTaken }} de {{ opp.spots }} vagas ocupadas</small>
            </div>
            <div class="agenda__badges">
              <BaseBadge v-if="opp.applications.pendente" tone="accent">
                {{ opp.applications.pendente }} por rever
              </BaseBadge>
              <BaseBadge v-if="opp.applications.confirmada" tone="secondary">
                {{ opp.applications.confirmada }} {{ opp.applications.confirmada === 1 ? 'confirmada' : 'confirmadas' }}
              </BaseBadge>
              <BaseBadge v-if="hasTakenPlace(opp)" tone="neutral">Decorreu</BaseBadge>
            </div>
          </li>
        </ul>
      </BaseCard>
      <div v-else class="panel__empty">
        <p>Ainda não publicaste nenhuma oportunidade.</p>
        <BaseButton to="/painel/oportunidades/nova" variant="outline" size="sm">Publicar a primeira</BaseButton>
      </div>
    </section>

    <!-- VOLUNTÁRIO -->
    <template v-else>
      <section class="panel__section">
        <div class="panel__section-head">
          <h2>Próximas actividades</h2>
          <NuxtLink to="/painel/candidaturas" class="panel__more">Ver todas as candidaturas</NuxtLink>
        </div>
        <BaseCard v-if="upcoming.data.value?.length" :padded="false">
          <ul class="agenda">
            <li v-for="(application, i) in upcoming.data.value" :key="application.id" class="agenda__item" :style="{ '--i': i }">
              <span class="agenda__date">
                <strong>{{ formatDate(application.opportunity.date, { weekday: undefined, month: undefined }) }}</strong>
                <small>{{ formatDate(application.opportunity.date, { weekday: undefined, day: undefined }) }}</small>
              </span>
              <div class="agenda__info">
                <NuxtLink :to="`/oportunidades/${application.opportunity.id}`">{{ application.opportunity.title }}</NuxtLink>
                <small><AppIcon name="clock" :size="14" />{{ application.opportunity.schedule }}</small>
                <small>
                  <AppIcon name="map-pin" :size="14" />{{ application.opportunity.municipality }}, {{ application.opportunity.province }}
                </small>
              </div>
              <BaseBadge :tone="APPLICATION_STATUS[application.status].tone">
                {{ APPLICATION_STATUS[application.status].label }}
              </BaseBadge>
            </li>
          </ul>
        </BaseCard>
        <div v-else class="panel__empty">
          <p>Ainda não tens actividades marcadas.</p>
          <BaseButton to="/oportunidades" variant="outline" size="sm">Encontrar uma oportunidade</BaseButton>
        </div>
      </section>

      <section v-if="recommended.data.value?.length" v-reveal class="panel__section">
        <h2>Recomendadas para ti</h2>
        <div class="grid grid--3">
          <OpportunityCard
            v-for="(opp, i) in recommended.data.value"
            :key="opp.id"
            v-reveal="i + 1"
            :opportunity="opp"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  gap: var(--space-6);
  max-width: 1120px;
}

.panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
}

.panel__head h1 {
  font-size: var(--text-3xl);
}

.panel__head {
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

/* A mão acena uma vez, depois de o título entrar */
.wave {
  display: inline-block;
  transform-origin: 70% 70%;
  animation: wave 1.6s ease-in-out 0.5s;
}

@keyframes wave {
  0%, 60%, 100% { rotate: 0deg; }
  10%, 30% { rotate: 14deg; }
  20% { rotate: -8deg; }
  40% { rotate: -4deg; }
  50% { rotate: 10deg; }
}

/* Indicadores e agenda entram em cascata (--i = posição) */
.panel__stats > *,
.agenda__item {
  --kc-rise: 14px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
  animation-delay: calc(var(--i, 0) * 80ms + 0.1s);
}

.agenda__item {
  animation-delay: calc(var(--i, 0) * 80ms + 0.35s);
}

.panel__stats {
  display: grid;
  gap: var(--space-4);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}

.panel__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
}

.panel__section {
  display: grid;
  gap: var(--space-4);
}

.panel__section h2 {
  font-size: var(--text-xl);
}

.panel__section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
}

.panel__more {
  font-size: var(--text-sm);
  font-weight: 600;
}

.panel__empty {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  padding: var(--space-5);
  border: 2px dashed var(--kc-mint-strong);
  border-radius: var(--radius-lg);
  color: var(--color-text-muted);
}

.agenda {
  margin: 0;
  padding: 0;
  list-style: none;
}

.agenda__item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
}

.agenda__item + .agenda__item {
  border-top: 1px solid var(--color-border);
}

.agenda__date {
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

.agenda__date--past {
  background: #eeece6;
  color: var(--color-text-muted);
}

.agenda__date strong {
  font-family: var(--font-display);
  font-size: var(--text-xl);
}

.agenda__date small {
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
}

.agenda__info {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.agenda__info a {
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-primary);
}

.agenda__info small {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
}

.agenda__badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
}

@media (max-width: 560px) {
  .agenda__item {
    flex-wrap: wrap;
  }
}
</style>
