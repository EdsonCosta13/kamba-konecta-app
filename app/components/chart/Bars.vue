<script setup lang="ts">
// <ChartBars> — barras horizontais de uma só série, ordenadas pelo dado.
// - highlight: a barra em destaque fica verde e as outras cinzentas (forma "ênfase");
//   sem destaque, todas ficam verdes.
// - reference: linha vertical fina com um valor de comparação (ex.: média mundial).
// - O valor fica escrito na ponta de cada barra; hover e foco mostram o mesmo em tooltip.
interface Item {
  label: string
  value: number
  highlight?: boolean
}

const props = withDefaults(
  defineProps<{
    items: Item[]
    format: (value: number) => string
    /** Valor máximo do eixo (por defeito, o maior valor) */
    max?: number
    reference?: { value: number; label: string }
    /** Texto curto após o valor no tooltip (ex.: "da população") */
    unit?: string
  }>(),
  { max: undefined, reference: undefined, unit: '' },
)

const hasHighlight = computed(() => props.items.some((i) => i.highlight))
const scaleMax = computed(() => props.max ?? Math.max(...props.items.map((i) => i.value), props.reference?.value ?? 0))
const pct = (v: number) => (v / scaleMax.value) * 100
</script>

<template>
  <div class="bars" :class="{ 'bars--reference': reference }">
    <div v-if="reference" class="bars__ref" :style="{ '--x': pct(reference.value) / 100 }" aria-hidden="true">
      <span class="bars__ref-label">{{ reference.label }}</span>
    </div>

    <ul class="bars__list">
      <li
        v-for="(item, i) in items"
        :key="item.label"
        class="bars__row"
        tabindex="0"
        :aria-label="`${item.label}: ${format(item.value)} ${unit}`"
        :style="{ '--i': i }"
      >
        <span class="bars__label">{{ item.label }}</span>
        <span class="bars__track">
          <span
            class="bars__bar"
            :class="{ 'bars__bar--muted': hasHighlight && !item.highlight }"
            :style="{ width: `max(${pct(item.value)}%, 3px)` }"
          />
          <span class="bars__value" :class="{ 'bars__value--strong': item.highlight }">{{ format(item.value) }}</span>
          <span class="bars__tip" aria-hidden="true">
            <strong>{{ format(item.value) }}</strong> {{ unit }}
            <small>{{ item.label }}</small>
          </span>
        </span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.bars {
  position: relative;
  --label-w: clamp(7.5rem, 32%, 12rem);
}

.bars--reference {
  padding-top: var(--space-6);
}

.bars__list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.bars__row {
  display: grid;
  grid-template-columns: var(--label-w) 1fr;
  align-items: center;
  gap: var(--space-3);
  min-height: 32px;
  padding-block: 2px;
  border-radius: var(--radius-sm);
  outline-offset: 2px;
}

.bars__label {
  font-size: var(--text-sm);
  line-height: 1.25;
}

/* Pista com espaço à direita para o valor que segue a ponta da barra */
.bars__track {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding-right: 4.5rem;
}

/* Barra fina, ponta arredondada só do lado do dado, base quadrada */
.bars__bar {
  flex-shrink: 0;
  height: 16px;
  border-radius: 0 4px 4px 0;
  background: var(--chart-1);
  transform-origin: left;
  animation: kc-grow-x 1s var(--ease-out) backwards;
  animation-delay: calc(var(--i) * 80ms + 0.15s);
  transition: filter var(--dur-fast) var(--ease), opacity var(--dur-fast) var(--ease);
}

.bars__bar--muted {
  background: var(--chart-muted);
}

/* Fundo da cor da superfície: a linha de referência passa por trás do valor, sem o riscar */
.bars__value {
  position: relative;
  z-index: 1;
  padding-inline: 2px;
  background: var(--color-surface);
  font-size: var(--text-sm);
  font-variant-numeric: tabular-nums;
  color: var(--color-text-muted);
  white-space: nowrap;
  animation: kc-fade-in 0.4s var(--ease) backwards;
  animation-delay: calc(var(--i) * 80ms + 0.7s);
}

.bars__value--strong {
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--color-text);
}

/* Hover e foco: a barra reage e aparece o tooltip */
.bars__row:hover .bars__bar,
.bars__row:focus-visible .bars__bar {
  filter: brightness(1.12) saturate(1.1);
}

.bars__tip {
  position: absolute;
  left: 0;
  bottom: calc(100% + 6px);
  z-index: 3;
  display: grid;
  padding: 0.4rem 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--kc-charcoal);
  color: var(--kc-white);
  font-size: var(--text-xs);
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  translate: 0 4px;
  transition: opacity var(--dur-fast) var(--ease), translate var(--dur-fast) var(--ease);
}

.bars__tip strong {
  font-size: var(--text-sm);
}

.bars__tip small {
  color: rgb(255 255 255 / 0.75);
}

.bars__row:hover .bars__tip,
.bars__row:focus-visible .bars__tip {
  opacity: 1;
  translate: 0 0;
}

/* Linha de referência: fina, contínua e discreta */
.bars__ref {
  position: absolute;
  top: 0;
  bottom: 0;
  /* --x: posição da referência entre 0 e 1 ao longo da pista */
  left: calc(var(--label-w) + var(--space-3) + (100% - var(--label-w) - var(--space-3) - 4.5rem) * var(--x));
  width: 0;
  border-left: 1px solid var(--color-text-muted);
  pointer-events: none;
}

.bars__ref-label {
  position: absolute;
  top: 0;
  left: 0;
  translate: -50% 0;
  padding: 0 0.35rem;
  background: var(--color-surface);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
}

@media (max-width: 520px) {
  .bars {
    --label-w: 100%;
  }

  .bars__row {
    grid-template-columns: 1fr;
    gap: var(--space-1);
  }

  .bars__ref {
    left: calc((100% - 4.5rem) * var(--x));
  }
}
</style>
