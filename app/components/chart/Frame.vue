<script setup lang="ts">
import type { ImpactSource } from '~/utils/impact'

// <ChartFrame> — moldura comum a todos os gráficos: título, subtítulo, fonte e a
// alternativa em tabela (o equivalente acessível do gráfico, sempre disponível).
const props = defineProps<{
  title: string
  subtitle?: string
  source: ImpactSource
  note?: string
  table: { columns: string[]; rows: (string | number)[][] }
}>()

const showTable = ref(false)
const id = useId()
</script>

<template>
  <figure class="chart" :aria-labelledby="`${id}-title`">
    <header class="chart__head">
      <div>
        <h3 :id="`${id}-title`" class="chart__title">{{ title }}</h3>
        <p v-if="subtitle" class="chart__subtitle">{{ subtitle }}</p>
      </div>
      <button
        type="button"
        class="chart__toggle"
        :aria-pressed="showTable"
        :aria-controls="`${id}-body`"
        @click="showTable = !showTable"
      >
        <AppIcon :name="showTable ? 'chart' : 'table'" :size="16" />
        {{ showTable ? 'Ver gráfico' : 'Ver tabela' }}
      </button>
    </header>

    <div :id="`${id}-body`" class="chart__body">
      <Transition name="kc-fade" mode="out-in">
        <div v-if="!showTable" key="plot" class="chart__plot">
          <slot />
        </div>
        <div v-else key="table" class="chart__table-wrap">
          <table class="chart__table">
            <caption class="sr-only">{{ title }}</caption>
            <thead>
              <tr>
                <th v-for="col in props.table.columns" :key="col" scope="col">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in props.table.rows" :key="r">
                <component :is="c === 0 ? 'th' : 'td'" v-for="(cell, c) in row" :key="c" :scope="c === 0 ? 'row' : undefined">
                  {{ cell }}
                </component>
              </tr>
            </tbody>
          </table>
        </div>
      </Transition>
    </div>

    <figcaption class="chart__source">
      <p v-if="note" class="chart__note">{{ note }}</p>
      <p>
        Fonte:
        <a :href="source.url" target="_blank" rel="noopener">
          {{ source.publisher }}, {{ source.label }}<AppIcon name="external" :size="12" />
        </a>
        ({{ source.date }}).
      </p>
    </figcaption>
  </figure>
</template>

<style scoped>
.chart {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.chart__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.chart__title {
  font-size: var(--text-lg);
  line-height: 1.3;
}

.chart__subtitle {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.chart__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-primary);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease), border-color var(--dur-base) var(--ease);
}

.chart__toggle:hover {
  border-color: var(--kc-teal);
  background: var(--kc-mint);
}

.chart__body {
  min-height: 120px;
}

.chart__table-wrap {
  overflow-x: auto;
}

.chart__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
  font-variant-numeric: tabular-nums;
}

.chart__table th,
.chart__table td {
  padding: 0.55rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  text-align: right;
}

.chart__table th:first-child,
.chart__table thead th:first-child {
  text-align: left;
}

.chart__table thead th {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text-muted);
}

.chart__table tbody th {
  font-weight: 600;
}

.chart__source {
  display: grid;
  gap: var(--space-1);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.chart__source a {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  color: var(--kc-teal-dark);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
