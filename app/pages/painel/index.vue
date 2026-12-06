<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'auth' })
useSeoMeta({ title: 'O meu painel' })

const { user } = useAuth()
const { data: opportunities } = await useFetch('/api/opportunities')

const isOrg = computed(() => user.value?.role === 'organizacao')
const firstName = computed(() => user.value?.name.split(' ')[0] ?? '')

// Dados de demonstração — ligar à API quando existir.
const stats = computed(() =>
  isOrg.value
    ? [
        { label: 'Oportunidades publicadas', value: 3, icon: 'building', tone: 'primary' as const },
        { label: 'Voluntários inscritos', value: 47, icon: 'users', tone: 'secondary' as const },
        { label: 'Horas doadas', value: 312, icon: 'clock', tone: 'accent' as const },
      ]
    : [
        { label: 'Horas de voluntariado', value: 24, icon: 'clock', tone: 'primary' as const, hint: '+6 este mês' },
        { label: 'Acções concluídas', value: 5, icon: 'check', tone: 'secondary' as const },
        { label: 'Candidaturas activas', value: 2, icon: 'heart', tone: 'accent' as const },
      ],
)

const upcoming = computed(() => opportunities.value?.slice(0, 2) ?? [])
const recommended = computed(() => opportunities.value?.slice(2, 5) ?? [])
</script>

<template>
  <div class="panel">
    <header class="panel__head">
      <div>
        <h1>Olá, {{ firstName }} <span class="wave" aria-hidden="true">👋</span></h1>
        <p class="muted">
          {{ isOrg ? 'Aqui está o resumo das tuas oportunidades.' : 'Obrigado por fazeres parte desta comunidade.' }}
        </p>
      </div>
      <BaseButton to="/oportunidades" variant="accent">
        <AppIcon name="search" :size="16" /> Explorar oportunidades
      </BaseButton>
    </header>

    <div class="panel__stats">
      <DashboardStatCard v-for="(s, i) in stats" :key="s.label" v-bind="s" :style="{ '--i': i }" />
    </div>

    <section class="panel__section">
      <h2>Próximas actividades</h2>
      <BaseCard :padded="false">
        <ul class="agenda">
          <li v-for="(opp, i) in upcoming" :key="opp.id" class="agenda__item" :style="{ '--i': i }">
            <span class="agenda__date">
              <strong>{{ formatDate(opp.date, { weekday: undefined, month: undefined }) }}</strong>
              <small>{{ formatDate(opp.date, { weekday: undefined, day: undefined }) }}</small>
            </span>
            <div class="agenda__info">
              <NuxtLink :to="`/oportunidades/${opp.id}`">{{ opp.title }}</NuxtLink>
              <small><AppIcon name="clock" :size="14" />{{ opp.schedule }}</small>
              <small><AppIcon name="map-pin" :size="14" />{{ opp.municipality }}, {{ opp.province }}</small>
            </div>
            <BaseBadge tone="secondary">Confirmado</BaseBadge>
          </li>
        </ul>
      </BaseCard>
    </section>

    <section v-reveal class="panel__section">
      <h2>Recomendadas para ti</h2>
      <div class="grid grid--3">
        <OpportunityCard v-for="(opp, i) in recommended" :key="opp.id" v-reveal="i + 1" :opportunity="opp" />
      </div>
    </section>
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

.panel__section {
  display: grid;
  gap: var(--space-4);
}

.panel__section h2 {
  font-size: var(--text-xl);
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

@media (max-width: 560px) {
  .agenda__item {
    flex-wrap: wrap;
  }
}
</style>
