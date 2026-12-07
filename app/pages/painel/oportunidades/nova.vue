<script setup lang="ts">
import type { Opportunity, OpportunityInput } from '#shared/types'

definePageMeta({ layout: 'dashboard', middleware: ['auth', 'organizacao'] })
useSeoMeta({ title: 'Publicar oportunidade' })

const { user, sessionExpired } = useAuth()

const saving = ref(false)
const fieldErrors = ref<Record<string, string>>({})
const formError = ref('')

async function publish(data: OpportunityInput) {
  saving.value = true
  fieldErrors.value = {}
  formError.value = ''
  try {
    // Publicada em nome da organização da conta; o id vem do título (RN-20, RN-21)
    const created = await $fetch<Opportunity>('/api/opportunities', { method: 'POST', body: data })
    await navigateTo(`/painel/oportunidades/${created.id}`)
  } catch (err) {
    if (apiStatus(err) === 401) return sessionExpired()
    fieldErrors.value = apiFieldErrors(err)
    if (!Object.keys(fieldErrors.value).length) formError.value = apiErrorMessage(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page">
    <header class="page__head">
      <NuxtLink to="/painel" class="page__back"><AppIcon name="arrow-left" :size="16" /> Voltar ao painel</NuxtLink>
      <h1>Publicar oportunidade</h1>
      <p class="muted">
        Em nome de <strong>{{ user?.organization?.name }}</strong>. Depois de publicada, aparece logo na pesquisa e
        os voluntários podem candidatar-se.
      </p>
    </header>

    <BaseCard>
      <OpportunityForm
        submit-label="Publicar oportunidade"
        :loading="saving"
        :errors="fieldErrors"
        :form-error="formError"
        @submit="publish"
        @cancel="navigateTo('/painel')"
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
