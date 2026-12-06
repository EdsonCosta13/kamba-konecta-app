<script setup lang="ts">
const { brand } = useAppConfig()

useSeoMeta({
  title: 'Sobre nós',
  description: brand.description,
})

const pillars = [
  { icon: 'heart', title: 'Promover o voluntariado', text: 'Damos visibilidade às causas e tornamos fácil dar o primeiro passo.' },
  { icon: 'users', title: 'Incentivar a participação social', text: 'Aproximamos cidadãos, organizações e comunidades para agirem em conjunto.' },
  { icon: 'target', title: 'Transformar intenções em acções', text: 'Ligamos a vontade de ajudar a necessidades reais, com impacto mensurável.' },
]

const values = [
  { title: 'Solidariedade', text: 'Ninguém fica para trás: cada comunidade conta.' },
  { title: 'Participação', text: 'A mudança constrói-se com muitas mãos.' },
  { title: 'Transparência', text: 'Informação clara sobre cada acção e o seu impacto.' },
  { title: 'Proximidade', text: 'Causas locais, com pessoas que conhecem o terreno.' },
]
</script>

<template>
  <div>
    <section class="about-hero">
      <div class="container">
        <div class="about-hero__inner">
          <span class="eyebrow">Sobre nós</span>
          <h1>Olá, somos a Kamba Konecta! <span aria-hidden="true">🤝</span></h1>
          <p class="about-hero__lead">
            Acreditamos no poder das pessoas para construir comunidades mais solidárias e participativas.
          </p>
          <p class="about-hero__tagline">{{ brand.tagline }}</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHeading
          v-reveal
          eyebrow="A nossa missão"
          title="Porque existimos"
          subtitle="Estamos aqui para promover o voluntariado, incentivar a participação social e transformar boas intenções em acções concretas."
        />
        <div class="grid grid--3">
          <BaseCard v-for="(p, i) in pillars" :key="p.title" v-reveal="i" class="pillar">
            <span class="pillar__icon" :class="`pillar__icon--${i}`"><AppIcon :name="p.icon" :size="24" /></span>
            <h3>{{ p.title }}</h3>
            <p class="muted">{{ p.text }}</p>
          </BaseCard>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container values">
        <div v-reveal>
          <span class="eyebrow">Os nossos valores</span>
          <h2>“Kamba” quer dizer amigo.</h2>
          <p class="values__intro muted">
            O nome diz tudo: queremos ser o amigo que liga quem quer ajudar a quem precisa de ajuda. Estes são os
            valores que orientam cada decisão.
          </p>
        </div>
        <dl v-reveal="1" class="values__list">
          <div v-for="v in values" :key="v.title">
            <dt>{{ v.title }}</dt>
            <dd>{{ v.text }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="section">
      <div v-reveal class="container join">
        <h2>Junta-te a nós</h2>
        <p class="muted">Seja como voluntário ou como organização, há lugar para ti na Kamba Konecta.</p>
        <div class="join__actions">
          <BaseButton to="/registar" variant="accent" size="lg">Quero ser voluntário</BaseButton>
          <BaseButton to="/oportunidades" variant="outline" size="lg">Ver oportunidades</BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-hero {
  position: relative;
  padding-block: var(--space-8);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.88);
  overflow: hidden;
}

.about-hero::before,
.about-hero::after {
  content: '';
  position: absolute;
  border-radius: 50%;
}

/* Os anéis entram a rodar e depois "respiram" devagar */
.about-hero::before,
.about-hero::after {
  animation:
    ring-in 1.1s var(--ease-out) 0.1s backwards,
    kc-breathe 10s ease-in-out 1.2s infinite;
}

.about-hero::after {
  animation-delay: 0.25s, 3s;
}

@keyframes ring-in {
  from {
    opacity: 0;
    scale: 0.6;
  }
}

.about-hero::before {
  right: -120px;
  top: -140px;
  width: 360px;
  height: 360px;
  border: 40px solid var(--kc-teal);
}

.about-hero::after {
  right: 40px;
  bottom: -200px;
  width: 300px;
  height: 300px;
  border: 36px solid var(--kc-amber);
}

.about-hero__inner {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--space-4);
  max-width: 760px;
}

.about-hero__inner > * {
  --kc-rise: 18px;
  animation: kc-fade-up 0.8s var(--ease-out) backwards;
}

.about-hero__inner > :nth-child(2) { animation-delay: 0.08s; }
.about-hero__inner > :nth-child(3) { animation-delay: 0.16s; }
.about-hero__inner > :nth-child(4) { animation-delay: 0.26s; }

.about-hero .eyebrow {
  color: var(--kc-amber);
}

.about-hero h1 {
  color: var(--kc-white);
}

.about-hero__lead {
  font-size: var(--text-xl);
}

.about-hero__tagline {
  font-family: var(--font-display);
  font-style: italic;
  font-weight: 600;
  color: var(--kc-amber);
}

.pillar {
  display: grid;
  gap: var(--space-3);
  align-content: start;
}

.pillar__icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: var(--radius-md);
  background: var(--kc-forest);
  color: var(--kc-white);
}

.pillar__icon--1 { background: var(--kc-teal); }
.pillar__icon--2 { background: var(--kc-amber); color: var(--kc-charcoal); }

.values {
  display: grid;
  gap: var(--space-6);
}

@media (min-width: 900px) {
  .values {
    grid-template-columns: 1fr 1.2fr;
    align-items: center;
  }
}

.values h2 {
  margin-top: var(--space-2);
}

.values__intro {
  margin-top: var(--space-3);
  font-size: var(--text-lg);
}

.values__list {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
}

.values__list div {
  padding: var(--space-5);
  border-left: 4px solid var(--kc-amber);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  background: var(--color-surface);
}

.values__list dt {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--color-primary);
}

.values__list dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
}

.join {
  display: grid;
  gap: var(--space-3);
  justify-items: center;
  text-align: center;
}

.join__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin-top: var(--space-3);
}
</style>
