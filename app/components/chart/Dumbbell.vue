<script setup lang="ts">
// <ChartDumbbell> — dois valores por categoria (ex.: mulheres e homens) ligados por um traço:
// a distância entre os pontos é a diferença. Pontos ≥ 10 px com anel da cor da superfície,
// legenda sempre visível, valores escritos só nas linhas em destaque.
interface Row {
  label: string
  a: number
  b: number
  emphasis?: boolean
}

const props = defineProps<{
  rows: Row[]
  seriesA: { label: string; color: string }
  seriesB: { label: string; color: string }
  format: (value: number) => string
  max: number
  step: number
}>()

const ticks = computed(() => {
  const out: number[] = []
  for (let v = 0; v <= props.max + 1e-9; v += props.step) out.push(v)
  return out
})
const pct = (v: number) => (v / props.max) * 100
</script>

<template>
  <div class="db" :style="{ '--ticks': ticks.length - 1 }">
    <ul class="db__legend">
      <li><span class="db__dot db__dot--legend" :style="{ background: seriesA.color }" aria-hidden="true" />{{ seriesA.label }}</li>
      <li><span class="db__dot db__dot--legend" :style="{ background: seriesB.color }" aria-hidden="true" />{{ seriesB.label }}</li>
    </ul>

    <ul class="db__rows">
      <li
        v-for="(row, i) in rows"
        :key="row.label"
        class="db__row"
        :class="{ 'db__row--emphasis': row.emphasis }"
        tabindex="0"
        :aria-label="`${row.label}: ${seriesA.label} ${format(row.a)}, ${seriesB.label} ${format(row.b)}`"
        :style="{ '--i': i }"
      >
        <span class="db__label">{{ row.label }}</span>
        <span class="db__track">
          <span
            class="db__line"
            :style="{ left: `${pct(Math.min(row.a, row.b))}%`, width: `${pct(Math.abs(row.b - row.a))}%` }"
          />
          <span class="db__dot" :style="{ left: `${pct(row.a)}%`, background: seriesA.color }" />
          <span class="db__dot" :style="{ left: `${pct(row.b)}%`, background: seriesB.color }" />

          <template v-if="row.emphasis">
            <span class="db__value db__value--start" :style="{ left: `${pct(Math.min(row.a, row.b))}%` }">
              {{ format(Math.min(row.a, row.b)) }}
            </span>
            <span class="db__value db__value--end" :style="{ left: `${pct(Math.max(row.a, row.b))}%` }">
              {{ format(Math.max(row.a, row.b)) }}
            </span>
          </template>

          <span class="db__tip" aria-hidden="true">
            <small class="db__tip-title">{{ row.label }}</small>
            <span class="db__tip-row">
              <span class="db__tip-key" :style="{ background: seriesA.color }" />
              <strong>{{ format(row.a) }}</strong><small>{{ seriesA.label }}</small>
            </span>
            <span class="db__tip-row">
              <span class="db__tip-key" :style="{ background: seriesB.color }" />
              <strong>{{ format(row.b) }}</strong><small>{{ seriesB.label }}</small>
            </span>
          </span>
        </span>
      </li>
    </ul>

    <div class="db__axis" aria-hidden="true">
      <span />
      <span class="db__ticks">
        <span v-for="t in ticks" :key="t" class="db__tick" :style="{ left: `${pct(t)}%` }">{{ format(t) }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.db {
  --label-w: clamp(7.5rem, 30%, 11rem);
  display: grid;
  gap: var(--space-3);
}

.db__legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-sm);
}

.db__legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.db__rows {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.db__row {
  display: grid;
  grid-template-columns: var(--label-w) 1fr;
  align-items: center;
  gap: var(--space-3);
  min-height: 40px;
  border-radius: var(--radius-sm);
  outline-offset: 2px;
}

.db__label {
  font-size: var(--text-sm);
  line-height: 1.25;
}

.db__row--emphasis .db__label {
  font-family: var(--font-display);
  font-weight: 600;
}

.db__track {
  position: relative;
  height: 40px;
  margin-inline: 6px;
  background-image: linear-gradient(to right, var(--chart-grid) 1px, transparent 1px);
  background-size: calc(100% / var(--ticks)) 100%;
}

.db__line {
  position: absolute;
  top: 50%;
  height: 2px;
  translate: 0 -50%;
  background: var(--color-text-muted);
  opacity: 0.45;
  transform-origin: left;
  animation: kc-grow-x 0.8s var(--ease-out) backwards;
  animation-delay: calc(var(--i) * 80ms + 0.35s);
}

/* Ponto ≥ 10 px com anel da cor da superfície (separa-o da linha e do outro ponto) */
.db__dot {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  translate: -50% -50%;
  box-shadow: 0 0 0 2px var(--color-surface);
  animation: kc-pop 0.5s var(--ease-spring) backwards;
  animation-delay: calc(var(--i) * 80ms + 0.15s);
  transition: scale var(--dur-fast) var(--ease-spring);
}

.db__dot--legend {
  position: static;
  translate: none;
  width: 10px;
  height: 10px;
  box-shadow: none;
  animation: none;
}

.db__row:hover .db__track .db__dot,
.db__row:focus-visible .db__track .db__dot {
  scale: 1.25;
}

.db__value {
  position: absolute;
  top: 50%;
  font-size: var(--text-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.db__value--start {
  translate: calc(-100% - 10px) -50%;
}

.db__value--end {
  translate: 10px -50%;
}

.db__tip {
  position: absolute;
  right: 0;
  bottom: calc(100% - 2px);
  z-index: 3;
  display: grid;
  gap: 2px;
  padding: 0.45rem 0.7rem;
  border-radius: var(--radius-sm);
  background: var(--kc-charcoal);
  color: var(--kc-white);
  font-size: var(--text-xs);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  translate: 0 4px;
  transition: opacity var(--dur-fast) var(--ease), translate var(--dur-fast) var(--ease);
}

.db__tip-title,
.db__tip-row small {
  color: rgb(255 255 255 / 0.75);
}

.db__tip-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.db__tip-key {
  width: 12px;
  height: 3px;
  border-radius: 2px;
}

.db__row:hover .db__tip,
.db__row:focus-visible .db__tip {
  opacity: 1;
  translate: 0 0;
}

.db__axis {
  display: grid;
  grid-template-columns: var(--label-w) 1fr;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.db__ticks {
  position: relative;
  height: 1.2em;
  margin-inline: 6px;
}

.db__tick {
  position: absolute;
  top: 0;
  translate: -50% 0;
}

@media (max-width: 520px) {
  .db {
    --label-w: 100%;
  }

  .db__row,
  .db__axis {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .db__axis > span:first-child {
    display: none;
  }
}
</style>
