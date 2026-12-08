<script setup lang="ts">
import type { Opportunity, OpportunityInput } from '#shared/types'

definePageMeta({ layout: 'dashboard', middleware: ['auth', 'organizacao'] })

const route = useRoute()
const id = String(route.params.id)
const { user, sessionExpired } = useAuth()

const { data: opportunity, error } = await useFetch<Opportunity>(`/api/opportunities/${id}`)

// Só a organização dona edita; para as outras, a oportunidade "não existe" (RN-26)
if (error.value || !opportunity.value || opportunity.value.organization.id !== user.value?.organization?.id) {
  throw pageError(error.value, 'Oportunidade não encontrada')
}

const opp = opportunity.value
useSeoMeta({ title: `Editar: ${opp.title}` })
// O formulário mostra a galeria actual e só envia `images` se ela mudar

const initial: OpportunityInput = {
  title: opp.title,
  summary: opp.summary,
  description: opp.description,
  category: opp.category,
  province: opp.province,
  municipality: opp.municipality,
  date: opp.date,
  schedule: opp.schedule,
  commitment: opp.commitment,
  spots: opp.spots,
  requirements: opp.requirements,
}

const saving = ref(false)
const fieldErrors = ref<Record<string, string>>({})
const formError = ref('')

async function save(data: OpportunityInput) {
  // Só os campos que mudaram (RN-23 aceita qualquer subconjunto). O id não muda com o título.
  const changes = Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) => JSON.stringify(value) !== JSON.stringify(initial[key as keyof OpportunityInput]),
    ),
  )
  if (!Object.keys(changes).length) return navigateTo(`/painel/oportunidades/${id}`)

  saving.value = true
  fieldErrors.value = {}
  formError.value = ''
  try {
    await $fetch<Opportunity>(`/api/opportunities/${id}`, { method: 'PATCH', body: changes })
    await navigateTo(`/painel/oportunidades/${id}`)
  } catch (err) {
    if (apiStatus(err) === 401) return sessionExpired()
    // 409: "Não podes reduzir as vagas para menos de N…" (RN-23)
    if (apiStatus(err) === 409) fieldErrors.value = { spots: apiErrorMessage(err) }
    else fieldErrors.value = apiFieldErrors(err)
    if (!Object.keys(fieldErrors.value).length) formError.value = apiErrorMessage(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page">
    <header class="page__head">
      <NuxtLink :to="`/painel/oportunidades/${id}`" class="page__back">
        <AppIcon name="arrow-left" :size="16" /> Voltar às candidaturas
      </NuxtLink>
      <h1>Editar oportunidade</h1>
      <p class="muted">O endereço da página não muda, mesmo que mudes o título: os links partilhados continuam a funcionar.</p>
    </header>

    <BaseCard>
      <OpportunityForm
        submit-label="Guardar alterações"
        :initial="initial"
        :images="opp.images"
        :spots-taken="opp.spotsTaken"
        :loading="saving"
        :errors="fieldErrors"
        :form-error="formError"
        @submit="save"
        @cancel="navigateTo(`/painel/oportunidades/${id}`)"
      />
    </BaseCard>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-5);
  max-width: 820px;
}

.page__head {
  display: grid;
  gap: var(--space-2);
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
</style>
