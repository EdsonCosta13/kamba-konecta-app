<script setup lang="ts">
// <BaseInput v-model="email" label="Email" type="email" />
const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    label: string
    type?: string
    placeholder?: string
    hint?: string
    error?: string
    icon?: string
    required?: boolean
    autocomplete?: string
    hideLabel?: boolean
  }>(),
  { type: 'text', placeholder: undefined, hint: undefined, error: undefined, icon: undefined, autocomplete: undefined },
)

const id = useId()
const describedBy = computed(() => (props.error || props.hint ? `${id}-desc` : undefined))
</script>

<template>
  <div class="field" :class="{ 'field--error': error }">
    <label :for="id" class="field__label" :class="{ 'sr-only': hideLabel }">
      {{ label }}<span v-if="required" aria-hidden="true" class="field__req"> *</span>
    </label>
    <div class="field__control">
      <AppIcon v-if="icon" :name="icon" :size="18" class="field__icon" />
      <input
        :id="id"
        v-model="model"
        :type="type"
        :placeholder="placeholder"
        :required="required"
        :autocomplete="autocomplete"
        :aria-invalid="!!error || undefined"
        :aria-describedby="describedBy"
        class="field__input"
        :class="{ 'field__input--icon': icon }"
      />
    </div>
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

.field__control {
  position: relative;
}

.field__icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}

.field__input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition: border-color var(--dur-base) var(--ease), box-shadow var(--dur-base) var(--ease);
}

.field__input--icon {
  padding-left: 2.6rem;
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

/* Erro: o campo abana uma vez e a mensagem desliza para o lugar */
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
