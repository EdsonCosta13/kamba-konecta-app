<script setup lang="ts">
// <BaseSelect v-model="province" label="Província" :options="[{ value: 'Luanda', label: 'Luanda' }]" />
const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    label: string
    options: { value: string; label: string }[]
    placeholder?: string
    hideLabel?: boolean
  }>(),
  { placeholder: undefined },
)

const id = useId()
</script>

<template>
  <div class="select">
    <label :for="id" class="select__label" :class="{ 'sr-only': hideLabel }">{{ label }}</label>
    <div class="select__control">
      <select :id="id" v-model="model" class="select__input">
        <option v-if="placeholder" value="">{{ placeholder }}</option>
        <option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
      <svg class="select__chevron" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.select {
  display: grid;
  gap: 0.4rem;
}

.select__label {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
}

.select__control {
  position: relative;
}

.select__input {
  width: 100%;
  padding: 0.75rem 2.6rem 0.75rem 1rem;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  appearance: none;
  cursor: pointer;
}

.select__input:hover {
  border-color: var(--kc-mint-strong);
}

.select__input:focus {
  outline: none;
  border-color: var(--color-secondary);
  box-shadow: 0 0 0 4px rgb(52 132 119 / 0.15);
}

.select__chevron {
  position: absolute;
  right: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}
</style>
