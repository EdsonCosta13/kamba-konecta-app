<script setup lang="ts">
withDefaults(defineProps<{ as?: string; padded?: boolean; interactive?: boolean }>(), {
  as: 'div',
  padded: true,
  interactive: false,
})
</script>

<template>
  <component :is="as" class="card" :class="{ 'card--padded': padded, 'card--interactive': interactive }">
    <slot />
  </component>
</template>

<style scoped>
.card {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.card--padded {
  padding: var(--space-5);
}

/* Usa translate (e não transform) para não chocar com as animações de listas,
   que deslocam os cartões com transform. */
.card--interactive {
  transition:
    translate 0.35s var(--ease-out),
    box-shadow 0.35s var(--ease-out),
    border-color var(--dur-base) var(--ease);
}

.card--interactive:hover,
.card--interactive:focus-within {
  translate: 0 -4px;
  box-shadow: var(--shadow-lg);
  border-color: var(--kc-mint-strong);
}

.card--interactive:active {
  translate: 0 -1px;
  transition-duration: 80ms;
}
</style>
