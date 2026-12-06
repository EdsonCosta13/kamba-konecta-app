<script setup lang="ts">
// <ChartSegmented> — um todo dividido em partes (≤ 6), numa barra alta de 28 px.
// Cada parte mostra a sua percentagem lá dentro quando cabe; quando não cabe, o valor
// passa para a legenda (e está sempre no tooltip e na tabela).
interface Part {
  label: string
  value: number
  color: string
  /** Cor do texto dentro do bloco: claro ou escuro, consoante o fundo */
  ink: 'light' | 'dark'
}

const props = withDefaults(
  defineProps<{
    parts: Part[]
    format: (value: number) => string
    /** Percentagem mínima para escrever o valor dentro do bloco */
    minLabel?: number
  }>(),
  { minLabel: 8 },
)

const total = computed(() => props.parts.reduce((s, p) => s + p.value, 0))
const share = (v: number) => (v / total.value) * 100
const fits = (p: Part) => share(p.value) >= props.minLabel
</script>

<template>
  <div class="seg">
    <div class="seg__bar">
      <span
        v-for="(p, i) in parts"
        :key="p.label"
        class="seg__part"
        :class="`seg__part--${p.ink}`"
        :style="{ flexGrow: p.value, background: p.color, '--i': i }"
        tabindex="0"
        :aria-label="`${p.label}: ${format(p.value)}`"
      >
        <span v-if="fits(p)" class="seg__value" aria-hidden="true">{{ format(p.value) }}</span>
        <span class="seg__tip" aria-hidden="true">
          <strong>{{ format(p.value) }}</strong>
          <small>{{ p.label }}</small>
        </span>
      </span>
    </div>

    <ul class="seg__legend">
      <li v-for="p in parts" :key="p.label">
        <span class="seg__swatch" :style="{ background: p.color }" aria-hidden="true" />
        {{ p.label }}<span v-if="!fits(p)" class="seg__legend-value">· {{ format(p.value) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.seg {
  display: grid;
  gap: var(--space-4);
}

/* Barra alta: 28 px, cantos de 4 px, 2 px de intervalo entre blocos */
.seg__bar {
  display: flex;
  gap: 2px;
  height: 28px;
}

/* flex-basis 0 + flex-grow = valor: a largura de cada bloco é proporcional ao dado */
.seg__part {
  position: relative;
  display: flex;
  align-items: center;
  flex-basis: 0;
  min-width: 4px;
  border-radius: 4px;
  outline-offset: 2px;
  transform-origin: left;
  animation: kc-grow-x 0.7s var(--ease-out) backwards;
  animation-delay: calc(var(--i) * 120ms + 0.15s);
  transition: filter var(--dur-fast) var(--ease);
}

.seg__part:hover,
.seg__part:focus-visible {
  filter: brightness(1.1);
}

.seg__value {
  padding-inline: 0.5rem;
  font-size: var(--text-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.seg__part--light .seg__value {
  color: var(--kc-white);
}

.seg__part--dark .seg__value {
  color: var(--kc-charcoal);
}

.seg__tip {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 6px);
  z-index: 3;
  display: grid;
  padding: 0.4rem 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--kc-charcoal);
  color: var(--kc-white);
  font-size: var(--text-xs);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  translate: -50% 4px;
  transition: opacity var(--dur-fast) var(--ease), translate var(--dur-fast) var(--ease);
}

.seg__tip strong {
  font-size: var(--text-sm);
}

.seg__tip small {
  color: rgb(255 255 255 / 0.75);
}

.seg__part:hover .seg__tip,
.seg__part:focus-visible .seg__tip {
  opacity: 1;
  translate: -50% 0;
}

.seg__legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-sm);
}

.seg__legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.seg__swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.seg__legend-value {
  color: var(--color-text-muted);
}
</style>
