<script setup lang="ts">
// <ChartGroupedBars> — duas (ou poucas) séries por categoria, barras horizontais agrupadas.
// Legenda sempre visível; valores escritos só nas linhas em destaque (ex.: "Mundo"),
// o resto lê-se no eixo, no tooltip (hover/foco) ou na tabela.
interface Series {
  key: string
  label: string
  color: string
}

interface Row {
  label: string
  values: Record<string, number>
  emphasis?: boolean
}

const props = withDefaults(
  defineProps<{
    series: Series[]
    rows: Row[]
    format: (value: number) => string
    max: number
    step: number
  }>(),
  {},
)

const ticks = computed(() => {
  const out: number[] = []
  for (let v = 0; v <= props.max + 1e-9; v += props.step) out.push(v)
  return out
})
const pct = (v: number) => (v / props.max) * 100
</script>

<template>
  <div class="gb" :style="{ '--ticks': ticks.length - 1 }">
    <ul class="gb__legend">
      <li v-for="s in series" :key="s.key">
        <span class="gb__swatch" :style="{ background: s.color }" aria-hidden="true" />{{ s.label }}
      </li>
    </ul>

    <ul class="gb__rows">
      <li
        v-for="(row, i) in rows"
        :key="row.label"
        class="gb__row"
        :class="{ 'gb__row--emphasis': row.emphasis }"
        tabindex="0"
        :aria-label="`${row.label}: ${series.map((s) => `${s.label} ${format(row.values[s.key] ?? 0)}`).join(', ')}`"
        :style="{ '--i': i }"
      >
        <span class="gb__label">{{ row.label }}</span>
        <span class="gb__track">
          <span v-for="s in series" :key="s.key" class="gb__bar-line">
            <span class="gb__bar" :style="{ width: `${pct(row.values[s.key] ?? 0)}%`, background: s.color }" />
            <span v-if="row.emphasis" class="gb__value">{{ format(row.values[s.key] ?? 0) }}</span>
          </span>

          <!-- Um só tooltip com todas as séries da categoria: o valor primeiro, o nome depois -->
          <span class="gb__tip" aria-hidden="true">
            <small class="gb__tip-title">{{ row.label }}</small>
            <span v-for="s in series" :key="s.key" class="gb__tip-row">
              <span class="gb__tip-key" :style="{ background: s.color }" />
              <strong>{{ format(row.values[s.key] ?? 0) }}</strong>
              <small>{{ s.label }}</small>
            </span>
          </span>
        </span>
      </li>
    </ul>

    <div class="gb__axis" aria-hidden="true">
      <span />
      <span class="gb__ticks">
        <span v-for="t in ticks" :key="t" class="gb__tick" :style="{ left: `${pct(t)}%` }">{{ format(t) }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.gb {
  --label-w: clamp(7.5rem, 30%, 11rem);
  --value-w: 3.75rem;
  display: grid;
  gap: var(--space-3);
}

.gb__legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-sm);
}

.gb__legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.gb__swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.gb__rows {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.gb__row {
  display: grid;
  grid-template-columns: var(--label-w) 1fr;
  align-items: center;
  gap: var(--space-3);
  border-radius: var(--radius-sm);
  outline-offset: 3px;
}

.gb__label {
  font-size: var(--text-sm);
  line-height: 1.25;
}

.gb__row--emphasis .gb__label {
  font-family: var(--font-display);
  font-weight: 600;
}

/* Grelha: linhas finas e contínuas em cada marca do eixo, só na área do gráfico */
.gb__track {
  position: relative;
  display: grid;
  gap: 2px;
  padding: 4px var(--value-w) 4px 0;
  background-image: linear-gradient(to right, var(--chart-grid) 1px, transparent 1px);
  background-size: calc(100% / var(--ticks)) 100%;
  background-origin: content-box;
  background-clip: content-box;
}

.gb__bar-line {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: 12px;
}

.gb__bar {
  flex-shrink: 0;
  height: 12px;
  min-width: 2px;
  border-radius: 0 4px 4px 0;
  transform-origin: left;
  animation: kc-grow-x 1s var(--ease-out) backwards;
  animation-delay: calc(var(--i) * 70ms + 0.15s);
  transition: filter var(--dur-fast) var(--ease);
}

/* O valor segue a ponta da barra (ocupa o espaço reservado à direita da pista) */
.gb__value {
  font-size: var(--text-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  animation: kc-fade-in 0.4s var(--ease) backwards;
  animation-delay: calc(var(--i) * 70ms + 0.8s);
}

.gb__row:hover .gb__bar,
.gb__row:focus-visible .gb__bar {
  filter: brightness(1.12) saturate(1.1);
}

.gb__tip {
  position: absolute;
  right: 0;
  bottom: calc(100% + 4px);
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

.gb__tip-title {
  color: rgb(255 255 255 / 0.75);
}

.gb__tip-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.gb__tip-row small {
  color: rgb(255 255 255 / 0.75);
}

/* Chave em traço (não em caixa) no tooltip */
.gb__tip-key {
  width: 12px;
  height: 3px;
  border-radius: 2px;
}

.gb__row:hover .gb__tip,
.gb__row:focus-visible .gb__tip {
  opacity: 1;
  translate: 0 0;
}

.gb__axis {
  display: grid;
  grid-template-columns: var(--label-w) 1fr;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.gb__ticks {
  position: relative;
  height: 1.2em;
  margin-right: var(--value-w);
}

.gb__tick {
  position: absolute;
  top: 0;
  translate: -50% 0;
  white-space: nowrap;
}

.gb__tick:first-child {
  translate: 0 0;
}

@media (max-width: 520px) {
  .gb {
    --label-w: 100%;
  }

  .gb__row,
  .gb__axis {
    grid-template-columns: 1fr;
    gap: var(--space-1);
  }

  .gb__axis > span:first-child {
    display: none;
  }
}
</style>
