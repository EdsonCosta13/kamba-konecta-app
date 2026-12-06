<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

// <BaseButton> — renderiza <NuxtLink> quando recebe `to`, senão <button>.
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'light'
    size?: 'sm' | 'md' | 'lg'
    to?: RouteLocationRaw
    type?: 'button' | 'submit' | 'reset'
    block?: boolean
    disabled?: boolean
    loading?: boolean
  }>(),
  { variant: 'primary', size: 'md', to: undefined, type: 'button' },
)

const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component
    :is="props.to ? NuxtLink : 'button'"
    :to="props.to"
    :type="props.to ? undefined : props.type"
    :disabled="props.to ? undefined : props.disabled || props.loading"
    :aria-busy="props.loading || undefined"
    class="btn"
    :class="[`btn--${props.variant}`, `btn--${props.size}`, { 'btn--block': props.block }]"
  >
    <span v-if="props.loading" class="btn__spinner" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.btn {
  --btn-bg: var(--color-primary);
  --btn-bg-hover: var(--color-primary-hover);
  --btn-fg: var(--color-on-primary);
  --btn-border: transparent;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 2px solid var(--btn-border);
  border-radius: var(--radius-full);
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-family: var(--font-display);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  text-decoration: none;
  transition:
    background-color var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease),
    border-color var(--dur-fast) var(--ease),
    box-shadow var(--dur-base) var(--ease-out),
    translate var(--dur-base) var(--ease-out),
    scale var(--dur-fast) var(--ease),
    opacity var(--dur-base) var(--ease);
}

.btn:hover {
  background: var(--btn-bg-hover);
  color: var(--btn-fg);
}

/* Botões cheios sobem 1 px e ganham sombra da própria cor ao passar o rato */
.btn:not(:disabled):hover {
  translate: 0 -1px;
  box-shadow: var(--btn-shadow, none);
}

/* Ao premir, "afundam" ligeiramente: resposta imediata ao toque */
.btn:not(:disabled):active {
  translate: 0 0;
  scale: 0.97;
  box-shadow: none;
  transition-duration: 60ms;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn--primary {
  --btn-shadow: 0 8px 18px -6px rgb(32 91 67 / 0.45);
}

/* Tamanhos */
.btn--sm { padding: 0.45rem 1rem; font-size: var(--text-xs); }
.btn--md { padding: 0.7rem 1.4rem; font-size: var(--text-sm); }
.btn--lg { padding: 0.9rem 1.8rem; font-size: var(--text-base); }
.btn--block { width: 100%; }

/* Variantes */
.btn--secondary {
  --btn-bg: var(--color-secondary);
  --btn-bg-hover: var(--color-secondary-hover);
  --btn-shadow: 0 8px 18px -6px rgb(52 132 119 / 0.45);
}

.btn--accent {
  --btn-bg: var(--color-accent);
  --btn-bg-hover: var(--color-accent-hover);
  --btn-fg: var(--color-on-accent);
  --btn-shadow: 0 8px 18px -6px rgb(201 138 42 / 0.55);
}

.btn--outline {
  --btn-bg: transparent;
  --btn-bg-hover: var(--color-primary);
  --btn-fg: var(--color-primary);
  --btn-border: var(--color-primary);
}

.btn--outline:hover {
  --btn-fg: var(--color-on-primary);
}

.btn--ghost {
  --btn-bg: transparent;
  --btn-bg-hover: var(--color-surface-alt);
  --btn-fg: var(--color-primary);
}

.btn--light {
  --btn-bg: var(--kc-white);
  --btn-bg-hover: var(--kc-mint);
  --btn-fg: var(--color-primary);
}

.btn__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
