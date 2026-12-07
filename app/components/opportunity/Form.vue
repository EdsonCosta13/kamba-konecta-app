<script setup lang="ts">
import type { CategorySlug, Commitment, OpportunityInput } from '#shared/types'

// <OpportunityForm submit-label="Publicar" :loading="saving" :errors="fieldErrors" @submit="save" />
// Publicar e editar uma oportunidade. Valida com as mesmas regras da API (secção 5 das regras
// de negócio); os erros que a API devolver chegam por `errors`, um por campo.
const props = withDefaults(
  defineProps<{
    submitLabel: string
    initial?: OpportunityInput
    /** Vagas já ocupadas: na edição, `spots` não pode descer abaixo disto (RN-23). */
    spotsTaken?: number
    loading?: boolean
    errors?: Record<string, string>
    formError?: string
  }>(),
  { initial: undefined, spotsTaken: 0, errors: () => ({}), formError: '' },
)
const emit = defineEmits<{ submit: [data: OpportunityInput]; cancel: [] }>()

const today = todayInAngola()

const form = reactive({
  title: props.initial?.title ?? '',
  summary: props.initial?.summary ?? '',
  description: props.initial?.description ?? '',
  category: props.initial?.category ?? '',
  province: props.initial?.province ?? '',
  municipality: props.initial?.municipality ?? '',
  date: props.initial?.date ?? '',
  schedule: props.initial?.schedule ?? '',
  commitment: (props.initial?.commitment ?? 'pontual') as Commitment,
  spots: props.initial ? String(props.initial.spots) : '',
  requirements: props.initial?.requirements.join('\n') ?? '',
})

const local = reactive<Record<string, string>>({})
// Os erros da API substituem os locais do mesmo campo
const errorOf = (field: string) => props.errors[field] || local[field] || ''

const { categories, provinces } = useCatalog()
const categoryOptions = computed(() => categories.value.map((c) => ({ value: c.slug, label: c.label })))
const provinceOptions = computed(() => provinces.value.map((p) => ({ value: p, label: p })))

const requirementList = computed(() =>
  form.requirements
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean),
)

function lengthError(value: string, min: number, max: number) {
  const length = value.trim().length
  if (!length) return 'Campo obrigatório.'
  if (length < min) return `Usa pelo menos ${min} caracteres.`
  if (length > max) return `Usa no máximo ${max} caracteres.`
  return ''
}

function validate() {
  local.title = lengthError(form.title, 5, 140)
  local.summary = lengthError(form.summary, 10, 280)
  local.description = lengthError(form.description, 20, 5000)
  local.category = form.category ? '' : 'Escolhe a causa.'
  local.province = form.province ? '' : 'Escolhe a província.'
  local.municipality = lengthError(form.municipality, 2, 80)
  local.schedule = lengthError(form.schedule, 3, 120)

  // Uma data nova não pode ser anterior a hoje; a que já estava guardada pode ficar (RN-22)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) local.date = 'Indica a data.'
  else if (form.date < today && form.date !== props.initial?.date) local.date = 'A data não pode ser anterior a hoje.'
  else local.date = ''

  const spots = Number(form.spots)
  if (!Number.isInteger(spots) || spots < 1 || spots > 10_000) local.spots = 'Indica um número inteiro de 1 a 10 000.'
  else if (spots < props.spotsTaken) local.spots = `Já há ${props.spotsTaken} vagas ocupadas por voluntários.`
  else local.spots = ''

  const requirements = requirementList.value
  if (requirements.length > 10) local.requirements = 'No máximo 10 requisitos (um por linha).'
  else if (requirements.some((r) => r.length < 2 || r.length > 160))
    local.requirements = 'Cada requisito tem de 2 a 160 caracteres.'
  else local.requirements = ''

  return !Object.values(local).some(Boolean)
}

function onSubmit() {
  if (!validate()) return
  emit('submit', {
    title: form.title.trim(),
    summary: form.summary.trim(),
    description: form.description.trim(),
    category: form.category as CategorySlug,
    province: form.province,
    municipality: form.municipality.trim(),
    date: form.date,
    schedule: form.schedule.trim(),
    commitment: form.commitment,
    spots: Number(form.spots),
    requirements: requirementList.value,
  })
}
</script>

<template>
  <form class="opp-form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="form.title" label="Título" required placeholder="Limpeza da praia da Ilha de Luanda" :error="errorOf('title')" />
    <BaseTextarea
      v-model="form.summary"
      label="Resumo"
      required
      :rows="2"
      :maxlength="280"
      hint="Aparece nos cartões das oportunidades (até 280 caracteres)."
      :error="errorOf('summary')"
    />
    <BaseTextarea
      v-model="form.description"
      label="Descrição"
      required
      :rows="6"
      :maxlength="5000"
      hint="O que vai acontecer, o que os voluntários vão fazer e o que oferecem."
      :error="errorOf('description')"
    />

    <div class="opp-form__row">
      <div class="opp-form__field">
        <BaseSelect v-model="form.category" label="Causa" placeholder="Escolhe a causa" :options="categoryOptions" />
        <p v-if="errorOf('category')" class="opp-form__error">{{ errorOf('category') }}</p>
      </div>
      <fieldset class="opp-form__commitment">
        <legend>Compromisso</legend>
        <label>
          <input v-model="form.commitment" type="radio" value="pontual" />
          <span><strong>Pontual</strong> · acontece num dia</span>
        </label>
        <label>
          <input v-model="form.commitment" type="radio" value="recorrente" />
          <span><strong>Recorrente</strong> · repete-se a partir da data</span>
        </label>
      </fieldset>
    </div>

    <div class="opp-form__row">
      <div class="opp-form__field">
        <BaseSelect v-model="form.province" label="Província" placeholder="Escolhe a província" :options="provinceOptions" />
        <p v-if="errorOf('province')" class="opp-form__error">{{ errorOf('province') }}</p>
      </div>
      <BaseInput v-model="form.municipality" label="Município ou bairro" required placeholder="Cazenga" :error="errorOf('municipality')" />
    </div>

    <div class="opp-form__row">
      <BaseInput
        v-model="form.date"
        :label="form.commitment === 'recorrente' ? 'Data de início' : 'Data'"
        type="date"
        required
        :error="errorOf('date')"
      />
      <BaseInput
        v-model="form.schedule"
        label="Horário"
        required
        :placeholder="form.commitment === 'recorrente' ? '09:00 – 12:00 · aos sábados' : '07:30 – 11:30'"
        :error="errorOf('schedule')"
      />
    </div>

    <BaseInput
      v-model="form.spots"
      label="Vagas"
      type="number"
      required
      :hint="spotsTaken ? `Já há ${spotsTaken} vagas ocupadas: não podes descer abaixo disso.` : 'Quantos voluntários precisas (1 a 10 000).'"
      :error="errorOf('spots')"
      class="opp-form__spots"
    />

    <BaseTextarea
      v-model="form.requirements"
      label="Requisitos (opcional)"
      :rows="4"
      placeholder="Maior de 16 anos&#10;Calçado fechado"
      hint="Um por linha, até 10."
      :error="errorOf('requirements')"
    />

    <p v-if="formError" class="opp-form__form-error" role="alert">{{ formError }}</p>

    <div class="opp-form__actions">
      <BaseButton type="submit" variant="primary" size="lg" :loading="loading">{{ submitLabel }}</BaseButton>
      <BaseButton variant="ghost" size="lg" @click="emit('cancel')">Cancelar</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.opp-form {
  display: grid;
  gap: var(--space-4);
}

.opp-form__row {
  display: grid;
  gap: var(--space-4);
}

@media (min-width: 720px) {
  .opp-form__row {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}

.opp-form__field {
  display: grid;
  gap: 0.4rem;
}

.opp-form__error {
  font-size: var(--text-xs);
  color: var(--color-danger);
}

.opp-form__spots {
  max-width: 260px;
}

.opp-form__commitment {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.opp-form__commitment legend {
  margin-bottom: 0.4rem;
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
}

.opp-form__commitment label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  cursor: pointer;
}

.opp-form__commitment input {
  accent-color: var(--kc-forest);
}

.opp-form__form-error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
}

.opp-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
