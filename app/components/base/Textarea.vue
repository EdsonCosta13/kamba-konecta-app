<script setup lang="ts">
// <BaseTextarea v-model="description" label="Descrição" :rows="6" />
// Os mesmos estilos e estados (dica, erro) do BaseInput, para texto mais longo.
const model = defineModel<string>({ default: '' })
const props = withDefaults(
  defineProps<{
    label: string
    placeholder?: string
    hint?: string
    error?: string
    required?: boolean
    rows?: number
    maxlength?: number
    hideLabel?: boolean
  }>(),
  { placeholder: undefined, hint: undefined, error: undefined, rows: 4, maxlength: undefined },
)

const id = useId()
const describedBy = computed(() => (props.error || props.hint ? `${id}-desc` : undefined))
</script>

<template>
  <div class="field" :class="{ 'field--error': error }">
    <label :for="id" class="field__label" :class="{ 'sr-only': hideLabel }">
      {{ label }}<span v-if="required" aria-hidden="true" class="field__req"> *</span>
    </label>
    <textarea
      :id="id"
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :required="required"
      :maxlength="maxlength"
      :aria-invalid="!!error || undefined"
      :aria-describedby="describedBy"
      class="field__input"
    />
    <p v-if="error || hint" :id="`${id}-desc`" class="field__desc">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: 0.4rem;
}

.field__label {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
}

.field__req {
  color: var(--color-danger);
}

.field__input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font: inherit;
  line-height: 1.5;
  resize: vertical;
  transition: border-color var(--dur-base) var(--ease), box-shadow var(--dur-base) var(--ease);
}

.field__input::placeholder {
  color: #8a9690;
}

.field__input:hover {
  border-color: var(--kc-mint-strong);
}

.field__input:focus {
  outline: none;
  border-color: var(--color-secondary);
  box-shadow: 0 0 0 4px rgb(52 132 119 / 0.15);
}

.field__desc {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.field--error .field__input {
  border-color: var(--color-danger);
  animation: kc-shake 0.4s var(--ease);
}

.field--error .field__input:focus {
  box-shadow: 0 0 0 4px rgb(180 67 47 / 0.15);
}

.field--error .field__desc {
  color: var(--color-danger);
  animation: kc-fade-down 0.25s var(--ease-out);
}
</style>
