<script setup lang="ts">
useSeoMeta({
  title: 'Impacto do voluntariado',
  description:
    'O voluntariado em números: dados recentes da ONU, da CAF, da Cruz Vermelha e do INE, no mundo, em África e em Angola.',
})

const S = IMPACT_SOURCES
const heroPhoto = getPhoto('jovens-voluntarios')
const lawVideo = getVideo('VALEzoqP1So')

// --- Mundo ---
const regionsSorted = [...REGION_RATES].sort((a, b) => b.total - a.total)
const regionBars = regionsSorted.map((r) => ({ label: r.region, value: r.total, highlight: r.region === 'África' }))

const typeSeries = [
  { key: 'direct', label: 'Directo (ajudar vizinhos, a comunidade)', color: 'var(--chart-1)' },
  { key: 'organization', label: 'Através de organizações', color: 'var(--chart-2)' },
]
const typeRows = [WORLD_RATE, ...regionsSorted].map((r) => ({
  label: r.region,
  values: { direct: r.direct, organization: r.organization },
  emphasis: r.region === 'Mundo',
}))

const genderRows = [WORLD_RATE, ...regionsSorted]
  .filter((r) => r.women !== null && r.men !== null)
  .map((r) => ({ label: r.region, a: r.women!, b: r.men!, emphasis: r.region === 'Mundo' }))

// --- Angola ---
const angolaTiles = [
  { value: 29, suffix: ' %', decimals: 0, label: 'dos angolanos fizeram voluntariado em 2024', source: S.caf },
  { value: 14.3, suffix: ' h', decimals: 1, label: 'de voluntariado por pessoa, em média, nesse ano', source: S.caf },
  { value: ANGOLA_RED_CROSS.volunteers, suffix: '', decimals: 0, label: 'voluntários na Cruz Vermelha de Angola', source: S.ifrc },
  { value: ANGOLA_POPULATION.medianAge, suffix: ' anos', decimals: 0, label: 'é a idade mediana da população', source: S.ine },
]

const AGE_COLORS = ['var(--chart-seq-1)', 'var(--chart-seq-2)', 'var(--chart-seq-3)', 'var(--chart-seq-4)']
const AGE_INK = ['dark', 'dark', 'light', 'light'] as const
const ageParts = ANGOLA_POPULATION.ageGroups.map((g, i) => ({ ...g, color: AGE_COLORS[i]!, ink: AGE_INK[i]! }))
const under25 = ANGOLA_POPULATION.ageGroups[0]!.value + ANGOLA_POPULATION.ageGroups[1]!.value

const cholera = ANGOLA_RED_CROSS.cholera
const choleraTiles = [
  { value: cholera.peopleReached, label: 'pessoas sensibilizadas para a saúde e a higiene' },
  { value: cholera.vaccineDoses, label: 'doses de vacina oral contra a cólera administradas com apoio' },
  { value: cholera.waterTablets, label: 'pastilhas para tornar a água segura distribuídas' },
]

const table = {
  regions: {
    columns: ['Região', 'Taxa mensal', 'Voluntários (milhões)'],
    rows: [WORLD_RATE, ...regionsSorted].map((r) => [r.region, formatPct(r.total), formatNumber(r.volunteersM)]),
  },
  types: {
    columns: ['Região', 'Directo', 'Através de organizações'],
    rows: typeRows.map((r) => [r.label, formatPct(r.values.direct), formatPct(r.values.organization)]),
  },
  gender: {
    columns: ['Região', 'Mulheres', 'Homens'],
    rows: genderRows.map((r) => [r.label, formatPct(r.a), formatPct(r.b)]),
  },
  angolaPct: {
    columns: ['', '% que fez voluntariado (2024)'],
    rows: ANGOLA_CAF.volunteeredPct.map((r) => [r.label, formatPct(r.value)]),
  },
  angolaHours: {
    columns: ['', 'Horas por pessoa (2024)'],
    rows: ANGOLA_CAF.hoursPerPerson.map((r) => [r.label, formatHours(r.value)]),
  },
  age: {
    columns: ['Grupo etário', '% da população (2024)'],
    rows: ANGOLA_POPULATION.ageGroups.map((g) => [g.label, formatPct(g.value)]),
  },
  redCross: {
    columns: ['Área', 'Pessoas alcançadas (2025)'],
    rows: ANGOLA_RED_CROSS.reachedByArea.map((r) => [r.label, formatNumber(r.value)]),
  },
}
</script>

<template>
  <div>
    <!-- HERO: o número que abre a página -->
    <section class="impact-hero">
      <div class="container impact-hero__grid">
        <div class="impact-hero__content">
          <span class="eyebrow">Impacto</span>
          <h1>O voluntariado em números</h1>
          <p class="impact-hero__figure">
            <CountUp :value="2.1" :decimals="1" :duration="1800" />
            <span>mil milhões</span>
          </p>
          <p class="impact-hero__lead">
            de pessoas fazem voluntariado todos os meses no mundo: <strong>34,5&nbsp;%</strong> da população com 15 ou
            mais anos. Em África, a taxa sobe para <strong>58,5&nbsp;%</strong>, a mais alta de todas as regiões.
          </p>
          <p class="impact-hero__source">
            Fonte: {{ S.swvr.publisher }}, <a :href="S.swvr.url" target="_blank" rel="noopener">{{ S.swvr.label }}</a>
            ({{ S.swvr.date }}).
          </p>
        </div>
        <figure class="impact-hero__photo">
          <MediaPhoto :photo="heroPhoto" loading="eager" sizes="(min-width: 960px) 40vw, 100vw" :ratio="4 / 3" />
          <figcaption>{{ heroPhoto.caption }} {{ heroPhoto.place }}.</figcaption>
        </figure>
      </div>
    </section>

    <!-- MUNDO -->
    <section class="section">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="No mundo"
          title="Onde e como se faz voluntariado"
          subtitle="Percentagem da população com 15 ou mais anos que fez voluntariado nas últimas quatro semanas. Estimativas de 2025."
        />

        <div class="charts">
          <ChartFrame
            v-reveal
            title="Taxa de voluntariado por região"
            subtitle="África lidera, bem acima da média mundial."
            :source="S.swvr"
            :table="table.regions"
          >
            <ChartBars :items="regionBars" :format="formatPct" :max="70" :reference="{ value: 34.5, label: 'Mundo 34,5 %' }" unit="da população" />
          </ChartFrame>

          <ChartFrame
            v-reveal="1"
            title="Ajudar directamente ou através de organizações"
            subtitle="No mundo, a ajuda directa é duas vezes mais comum. Nas Américas, as duas formas quase se igualam."
            :source="S.swvr"
            :table="table.types"
          >
            <ChartGroupedBars :series="typeSeries" :rows="typeRows" :format="formatPct" :max="40" :step="10" />
          </ChartFrame>

          <ChartFrame
            v-reveal
            class="charts__wide"
            title="Mulheres e homens"
            subtitle="Os homens fazem um pouco mais de voluntariado registado, sobretudo onde as mulheres têm menos oportunidades fora de casa."
            :source="S.swvr"
            note="Sem valores por sexo publicados para a Europa e Ásia Central."
            :table="table.gender"
          >
            <ChartDumbbell
              :rows="genderRows"
              :series-a="{ label: 'Mulheres', color: 'var(--chart-2)' }"
              :series-b="{ label: 'Homens', color: 'var(--chart-1)' }"
              :format="formatPct"
              :max="70"
              :step="10"
            />
          </ChartFrame>
        </div>
      </div>
    </section>

    <!-- ANGOLA -->
    <section class="section section--alt">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="Em Angola"
          title="Um país jovem, com vontade de ajudar"
          subtitle="Os dados sobre voluntariado em Angola ainda são poucos. Reunimos os mais recentes de fontes públicas."
        />

        <ul class="tiles">
          <li v-for="(t, i) in angolaTiles" :key="t.label" v-reveal="i" class="tile">
            <p class="tile__value"><CountUp :value="t.value" :decimals="t.decimals" />{{ t.suffix }}</p>
            <p class="tile__label">{{ t.label }}</p>
            <p class="tile__source">{{ t.source.publisher }}</p>
          </li>
        </ul>

        <div class="charts">
          <ChartFrame
            v-reveal
            title="Quem fez voluntariado em 2024"
            subtitle="Percentagem de adultos que deu tempo a uma causa no último ano."
            :source="S.caf"
            :table="table.angolaPct"
          >
            <ChartBars :items="ANGOLA_CAF.volunteeredPct" :format="formatPct" :max="50" unit="dos adultos" />
          </ChartFrame>

          <ChartFrame
            v-reveal="1"
            title="Horas de voluntariado por pessoa"
            subtitle="Média anual por pessoa em 2024: os angolanos dão quase tanto tempo como a média africana."
            :source="S.caf"
            :table="table.angolaHours"
          >
            <ChartBars :items="ANGOLA_CAF.hoursPerPerson" :format="formatHours" :max="16" unit="por pessoa" />
          </ChartFrame>

          <ChartFrame
            v-reveal
            title="Estrutura etária da população"
            :subtitle="`${formatPct(under25)} dos angolanos têm menos de 25 anos: uma enorme reserva de energia para o voluntariado.`"
            :source="S.ine"
            :note="`População total: ${formatNumber(ANGOLA_POPULATION.total)} habitantes (19/09/2024).`"
            :table="table.age"
          >
            <ChartSegmented :parts="ageParts" :format="formatPct" />
          </ChartFrame>

          <ChartFrame
            v-reveal="1"
            title="Cruz Vermelha de Angola: pessoas alcançadas em 2025"
            subtitle="A saúde é, de longe, a maior área de trabalho dos 4 665 voluntários."
            :source="S.ifrc"
            note="Escala linear: as áreas mais pequenas aparecem como barras muito finas; os valores exactos estão na tabela."
            :table="table.redCross"
          >
            <ChartBars :items="ANGOLA_RED_CROSS.reachedByArea" :format="formatNumber" unit="pessoas" />
          </ChartFrame>
        </div>

        <!-- Resposta à cólera: o que os voluntários conseguiram -->
        <div v-reveal class="cholera">
          <div class="cholera__intro">
            <span class="eyebrow">Voluntários em acção</span>
            <h3>Resposta à cólera em 2025</h3>
            <p class="muted">
              A Cruz Vermelha de Angola formou mais de {{ cholera.volunteersTrained }} voluntários em vacinação oral,
              pontos de reidratação, promoção da higiene e vigilância comunitária.
            </p>
          </div>
          <ul class="cholera__stats">
            <li v-for="c in choleraTiles" :key="c.label">
              <strong><CountUp :value="c.value" /></strong>
              <span>{{ c.label }}</span>
            </li>
          </ul>
          <p class="cholera__source">
            Fonte: <a :href="S.ifrc.url" target="_blank" rel="noopener">{{ S.ifrc.publisher }}, {{ S.ifrc.label }}</a>.
          </p>
        </div>

        <!-- Enquadramento legal + vídeo -->
        <div class="law">
          <div v-reveal class="law__timeline">
            <span class="eyebrow">Enquadramento</span>
            <h3>O voluntariado na lei angolana</h3>
            <ol class="timeline">
              <li v-for="(step, i) in ANGOLA_TIMELINE" :key="step.title" :style="{ '--i': i }">
                <span class="timeline__date">{{ step.date }}</span>
                <div>
                  <a :href="step.url" target="_blank" rel="noopener" class="timeline__title">
                    {{ step.title }}<AppIcon name="external" :size="12" />
                  </a>
                  <p class="muted">{{ step.text }}</p>
                </div>
              </li>
            </ol>
          </div>
          <MediaVideo v-reveal="1" :video="lawVideo" />
        </div>
      </div>
    </section>

    <!-- SOBRE OS DADOS -->
    <section class="section">
      <div class="container about-data">
        <div v-reveal>
          <span class="eyebrow">Sobre os dados</span>
          <h2>Como ler estes números</h2>
          <ul class="about-data__notes">
            <li>
              <strong>As fontes medem coisas diferentes.</strong> A ONU conta quem fez voluntariado nas últimas quatro
              semanas (população com 15 ou mais anos); a CAF conta quem o fez no último ano. Por isso os valores não se
              comparam entre fontes.
            </li>
            <li>
              <strong>Mais voluntários ou melhor medição?</strong> O relatório da ONU de 2022 indicava 14,9&nbsp;%. A
              subida para 34,5&nbsp;% deve-se sobretudo a medir melhor o voluntariado informal (ajudar vizinhos), e não a
              um aumento real.
            </li>
            <li>
              <strong>Angola tem poucos dados próprios.</strong> Os valores de Angola vêm de inquéritos internacionais
              (CAF), de relatórios de organizações (Cruz Vermelha) e do Censo 2024 (INE).
            </li>
          </ul>
        </div>
        <div v-reveal="1">
          <h3 class="about-data__title">Fontes</h3>
          <ul class="sources">
            <li v-for="s in S" :key="s.id">
              <a :href="s.url" target="_blank" rel="noopener">{{ s.label }}<AppIcon name="external" :size="12" /></a>
              <span>{{ s.publisher }} · {{ s.date }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section impact-cta">
      <div v-reveal class="container impact-cta__inner">
        <h2>Faz parte destes números</h2>
        <p>Cada hora conta. Encontra uma causa perto de ti e junta-te a quem já está a ajudar.</p>
        <div class="impact-cta__actions">
          <BaseButton to="/oportunidades" variant="accent" size="lg">
            Encontrar oportunidades <AppIcon name="arrow-right" :size="18" />
          </BaseButton>
          <BaseButton to="/historias" variant="light" size="lg">Ver histórias</BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- HERO ---------- */
.impact-hero {
  position: relative;
  padding-block: var(--space-7) var(--space-8);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.86);
  overflow: hidden;
}

.impact-hero::before {
  content: '';
  position: absolute;
  left: -140px;
  bottom: -180px;
  width: 380px;
  height: 380px;
  border: 40px solid rgb(230 162 60 / 0.18);
  border-radius: 50%;
  animation: kc-breathe 10s ease-in-out infinite;
}

.impact-hero__grid {
  position: relative;
  display: grid;
  gap: var(--space-7);
  align-items: center;
}

@media (min-width: 960px) {
  .impact-hero__grid {
    grid-template-columns: 1.1fr 0.9fr;
  }
}

.impact-hero__content {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
}

.impact-hero__content > * {
  --kc-rise: 16px;
  animation: kc-fade-up 0.8s var(--ease-out) backwards;
}

.impact-hero__content > :nth-child(2) { animation-delay: 0.08s; }
.impact-hero__content > :nth-child(3) { animation-delay: 0.16s; }
.impact-hero__content > :nth-child(4) { animation-delay: 0.26s; }
.impact-hero__content > :nth-child(5) { animation-delay: 0.34s; }

.impact-hero .eyebrow {
  color: var(--kc-amber);
}

.impact-hero h1 {
  font-size: var(--text-3xl);
  color: var(--kc-white);
}

/* Número-herói: um só por página, na mesma fonte sem serifa */
.impact-hero__figure {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 var(--space-3);
  font-family: var(--font-display);
  font-weight: 700;
  line-height: 1;
  color: var(--kc-white);
}

.impact-hero__figure :deep(.count-up) {
  font-size: clamp(3.5rem, 2rem + 6vw, 6rem);
  color: var(--kc-amber);
}

.impact-hero__figure > span:last-child {
  font-size: var(--text-2xl);
}

.impact-hero__lead {
  max-width: 560px;
  font-size: var(--text-lg);
}

.impact-hero__lead strong {
  color: var(--kc-white);
}

.impact-hero__source {
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.65);
}

.impact-hero__source a {
  color: rgb(255 255 255 / 0.85);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.impact-hero__photo {
  margin: 0;
  animation: kc-pop-in 1s var(--ease-out) 0.2s backwards;
}

.impact-hero__photo :deep(img) {
  border-radius: var(--radius-xl);
  box-shadow: 0 24px 50px rgb(0 0 0 / 0.25);
}

.impact-hero__photo figcaption {
  margin-top: var(--space-3);
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.65);
}

/* ---------- GRELHA DE GRÁFICOS ---------- */
.charts {
  display: grid;
  gap: var(--space-5);
  align-items: start;
}

@media (min-width: 960px) {
  .charts {
    grid-template-columns: 1fr 1fr;
  }

  .charts__wide {
    grid-column: 1 / -1;
  }
}

/* ---------- INDICADORES DE ANGOLA ---------- */
.tiles {
  display: grid;
  gap: var(--space-4);
  margin: 0 0 var(--space-6);
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
}

.tile {
  display: grid;
  gap: var(--space-1);
  align-content: start;
  padding: var(--space-5);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}

.tile__value {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 700;
  line-height: 1.1;
  color: var(--color-primary);
}

.tile__label {
  font-weight: 600;
}

.tile__source {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

/* ---------- CÓLERA ---------- */
.cholera {
  display: grid;
  gap: var(--space-5);
  margin-top: var(--space-6);
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.85);
}

@media (min-width: 960px) {
  .cholera {
    grid-template-columns: 1fr 1.4fr;
    align-items: center;
  }
}

.cholera .eyebrow {
  color: var(--kc-amber);
}

.cholera h3 {
  margin-block: var(--space-2);
  font-size: var(--text-2xl);
  color: var(--kc-white);
}

.cholera .muted {
  color: rgb(255 255 255 / 0.75);
}

.cholera__stats {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
}

.cholera__stats li {
  display: grid;
  gap: var(--space-1);
  padding-left: var(--space-4);
  border-left: 3px solid var(--kc-amber);
}

.cholera__stats strong {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  color: var(--kc-white);
}

.cholera__stats span {
  font-size: var(--text-sm);
}

.cholera__source {
  grid-column: 1 / -1;
  font-size: var(--text-xs);
  color: rgb(255 255 255 / 0.6);
}

.cholera__source a {
  color: rgb(255 255 255 / 0.85);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* ---------- LEI + VÍDEO ---------- */
.law {
  display: grid;
  gap: var(--space-6);
  margin-top: var(--space-7);
  align-items: start;
}

@media (min-width: 960px) {
  .law {
    grid-template-columns: 1fr 1fr;
  }
}

.law__timeline h3 {
  margin-block: var(--space-2) var(--space-5);
  font-size: var(--text-2xl);
}

/* Linha do tempo: traço vertical que se desenha e marcos que entram em cascata */
.timeline {
  position: relative;
  display: grid;
  gap: var(--space-5);
  margin: 0;
  padding: 0 0 0 var(--space-5);
  list-style: none;
}

.timeline::before {
  content: '';
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 5px;
  width: 2px;
  background: var(--kc-mint-strong);
  transform-origin: top;
  animation: grow-y 1.2s var(--ease-out) backwards;
}

@keyframes grow-y {
  from { scale: 1 0; }
}

.timeline li {
  position: relative;
  display: grid;
  gap: var(--space-1);
  --kc-rise: 10px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
  animation-delay: calc(var(--i) * 120ms + 0.2s);
}

.timeline li::before {
  content: '';
  position: absolute;
  top: 6px;
  left: calc(var(--space-5) * -1);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--kc-forest);
  box-shadow: 0 0 0 3px var(--kc-mint);
}

.timeline__date {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--kc-teal-dark);
}

.timeline__title {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-primary);
}

/* ---------- SOBRE OS DADOS ---------- */
.about-data {
  display: grid;
  gap: var(--space-7);
}

@media (min-width: 960px) {
  .about-data {
    grid-template-columns: 1.3fr 1fr;
  }
}

.about-data h2 {
  margin-block: var(--space-2) var(--space-4);
}

.about-data__notes {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding-left: var(--space-5);
}

.about-data__title {
  margin-bottom: var(--space-4);
}

.sources {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sources li {
  display: grid;
  gap: 2px;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.sources a {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-weight: 600;
  color: var(--kc-teal-dark);
}

.sources span {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

/* ---------- CTA ---------- */
.impact-cta {
  background: var(--kc-teal-dark);
  color: rgb(255 255 255 / 0.88);
}

.impact-cta__inner {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  text-align: center;
}

.impact-cta h2 {
  color: var(--kc-white);
}

.impact-cta__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin-top: var(--space-2);
}
</style>
