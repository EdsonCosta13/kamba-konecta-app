<script setup lang="ts">
withDefaults(
  defineProps<{ label: string; value: string | number; icon: string; tone?: 'primary' | 'secondary' | 'accent'; hint?: string }>(),
  { tone: 'primary', hint: undefined },
)
</script>

<template>
  <BaseCard class="stat">
    <span class="stat__icon" :class="`stat__icon--${tone}`"><AppIcon :name="icon" :size="22" /></span>
    <div>
      <p class="stat__value">
        <CountUp v-if="typeof value === 'number'" :value="value" :duration="1200" />
        <template v-else>{{ value }}</template>
      </p>
      <p class="stat__label">{{ label }}</p>
      <p v-if="hint" class="stat__hint">{{ hint }}</p>
    </div>
  </BaseCard>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
}

.stat__icon {
  transition: rotate 0.5s var(--ease-spring), scale 0.5s var(--ease-spring);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
}

.stat:hover .stat__icon {
  rotate: -8deg;
  scale: 1.08;
}

.stat__icon--primary { background: var(--kc-mint); color: var(--kc-forest); }
.stat__icon--secondary { background: #dcece9; color: var(--kc-teal-dark); }
.stat__icon--accent { background: var(--kc-amber-soft); color: #9a6a1c; }

.stat__value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  line-height: 1.1;
  color: var(--color-primary);
}

.stat__label {
  margin-top: var(--space-1);
  font-weight: 600;
}

.stat__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
