<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'primary' | 'secondary' | 'accent' | 'neutral' }>(), {
  tone: 'primary',
})
</script>

<template>
  <span class="badge" :class="`badge--${tone}`"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.7rem;
  border-radius: var(--radius-full);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}

.badge--primary { background: var(--kc-mint); color: var(--kc-forest); }
.badge--secondary { background: #dcece9; color: var(--kc-teal-dark); }
.badge--accent { background: var(--kc-amber-soft); color: #7a5413; }
.badge--neutral { background: #eeece6; color: var(--color-text-muted); }
</style>
