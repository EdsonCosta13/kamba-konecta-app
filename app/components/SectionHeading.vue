<script setup lang="ts">
withDefaults(defineProps<{ eyebrow?: string; title: string; subtitle?: string; align?: 'left' | 'center' }>(), {
  eyebrow: undefined,
  subtitle: undefined,
  align: 'left',
})
</script>

<template>
  <header class="section-heading" :class="`section-heading--${align}`">
    <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
    <h2>{{ title }}</h2>
    <p v-if="subtitle" class="section-heading__subtitle">{{ subtitle }}</p>
    <slot />
  </header>
</template>

<style scoped>
.section-heading {
  display: grid;
  gap: var(--space-3);
  max-width: 640px;
  margin-bottom: var(--space-6);
}

.section-heading--center {
  margin-inline: auto;
  text-align: center;
  justify-items: center;
}

.section-heading__subtitle {
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}
</style>
