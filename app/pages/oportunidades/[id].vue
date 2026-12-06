<script setup lang="ts">
import { getCategory } from '#shared/utils/catalog'

const route = useRoute()
const { isLoggedIn } = useAuth()

const { data: opportunity, error } = await useFetch(`/api/opportunities/${route.params.id}`)

if (error.value || !opportunity.value) {
  throw createError({ statusCode: 404, message: 'Oportunidade não encontrada', fatal: true })
}

const opp = computed(() => opportunity.value!)
const category = computed(() => getCategory(opp.value.category))
const tone = computed(() => categoryTone(opp.value.category))
const left = computed(() => spotsLeft(opp.value.spots, opp.value.spotsTaken))
const filled = computed(() => Math.round((opp.value.spotsTaken / opp.value.spots) * 100))
const photo = computed(() => categoryPhoto(opp.value.category))

// Ao voltar à lista, o cabeçalho encolhe até ao cartão desta oportunidade.
useActiveOpportunity().value = opp.value.id

useSeoMeta({
  title: () => opp.value.title,
  description: () => opp.value.summary,
  ogDescription: () => opp.value.summary,
})

// Candidatura de demonstração (sem backend).
const applied = ref(false)
const applying = ref(false)

async function apply() {
  if (!isLoggedIn.value) {
    return navigateTo({ path: '/entrar', query: { redirect: route.fullPath } })
  }
  applying.value = true
  await new Promise((r) => setTimeout(r, 600)) // TODO: POST /api/applications
  applying.value = false
  applied.value = true
}
</script>

<template>
  <div>
    <section class="detail-head" :class="`detail-head--${tone}`">
      <!-- A mesma fotografia do cartão: na transição, a imagem do cartão cresce até aqui -->
      <MediaPhoto :photo="photo" loading="eager" sizes="100vw" class="detail-head__photo" />
      <div class="container">
        <NuxtLink to="/oportunidades" class="detail-head__back">
          <AppIcon name="arrow-left" :size="16" /> Todas as oportunidades
        </NuxtLink>
        <div class="detail-head__tags">
          <span class="detail-head__tag"><AppIcon :name="category.icon" :size="14" /> {{ category.label }}</span>
          <span class="detail-head__tag">{{ opp.commitment === 'recorrente' ? 'Recorrente' : 'Pontual' }}</span>
        </div>
        <h1>{{ opp.title }}</h1>
        <p class="detail-head__org">
          Organizado por <strong>{{ opp.organization.name }}</strong>
        </p>
      </div>
    </section>

    <div class="container detail">
      <article class="detail__main">
        <section>
          <h2>Sobre a oportunidade</h2>
          <p class="detail__lead">{{ opp.summary }}</p>
          <p>{{ opp.description }}</p>
        </section>

        <section>
          <h2>O que precisas</h2>
          <ul class="detail__reqs">
            <li v-for="req in opp.requirements" :key="req">
              <span><AppIcon name="check" :size="16" /></span>{{ req }}
            </li>
          </ul>
        </section>

        <BaseCard class="detail__org">
          <span class="detail__avatar" aria-hidden="true">{{ opp.organization.initials }}</span>
          <div>
            <h3>{{ opp.organization.name }}</h3>
            <p class="muted">Organização parceira da Kamba Konecta em {{ opp.province }}.</p>
          </div>
        </BaseCard>
      </article>

      <aside class="detail__aside">
        <BaseCard class="info">
          <ul class="info__list">
            <li>
              <AppIcon name="calendar" />
              <div>
                <small>Data</small>
                <strong>{{ formatDate(opp.date, { weekday: 'long', month: 'long', year: 'numeric' }) }}</strong>
              </div>
            </li>
            <li>
              <AppIcon name="clock" />
              <div>
                <small>Horário</small>
                <strong>{{ opp.schedule }}</strong>
              </div>
            </li>
            <li>
              <AppIcon name="map-pin" />
              <div>
                <small>Local</small>
                <strong>{{ opp.municipality }}, {{ opp.province }}</strong>
              </div>
            </li>
            <li>
              <AppIcon name="users" />
              <div>
                <small>Vagas</small>
                <strong>{{ left }} de {{ opp.spots }} disponíveis</strong>
              </div>
            </li>
          </ul>

          <div class="info__progress" aria-hidden="true"><span :style="{ width: `${filled}%` }" /></div>

          <!-- O botão encolhe e dá lugar à confirmação, que aparece com um pequeno ressalto -->
          <Transition name="kc-swap" mode="out-in">
            <div v-if="applied" key="ok" class="info__success" role="status">
              <span class="info__check"><AppIcon name="check" :size="20" /></span>
              <span><strong>Candidatura enviada!</strong> A organização vai contactar-te em breve.</span>
            </div>
            <BaseButton
              v-else
              key="apply"
              variant="accent"
              size="lg"
              block
              :disabled="left === 0"
              :loading="applying"
              @click="apply"
            >
              {{ left === 0 ? 'Vagas esgotadas' : applying ? 'A enviar…' : 'Quero participar' }}
            </BaseButton>
          </Transition>
          <Transition name="kc-fade">
            <p v-if="!isLoggedIn && left > 0 && !applied" class="info__note">Vais precisar de iniciar sessão.</p>
          </Transition>
        </BaseCard>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* Recebe a faixa colorida do cartão na transição entre páginas (ver main.css) */
.detail-head {
  --tone: var(--kc-forest);
  position: relative;
  padding-block: var(--space-7) var(--space-8);
  color: var(--kc-white);
  background: var(--tone);
  overflow: hidden;
  view-transition-name: opp-hero;
}

/* Mesmos tons escuros do cartão: texto branco legível em todas as causas */
.detail-head--primary { --tone: var(--kc-forest); }
.detail-head--secondary { --tone: var(--kc-teal-dark); }
.detail-head--accent { --tone: #8a5a12; }

.detail-head__photo {
  position: absolute;
  inset: 0;
}

/* Véu na cor da causa: forte à esquerda (onde está o texto), mais leve à direita */
.detail-head::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1; /* por cima da fotografia, por baixo do texto (.container também tem z-index: 1 e vem depois) */
  background: linear-gradient(
    100deg,
    color-mix(in srgb, var(--tone) 94%, transparent) 0%,
    color-mix(in srgb, var(--tone) 82%, transparent) 45%,
    color-mix(in srgb, var(--tone) 35%, transparent) 100%
  );
}

.detail-head::after {
  content: '';
  position: absolute;
  right: -80px;
  bottom: -160px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  border: 40px solid rgb(255 255 255 / 0.12);
}

.detail-head .container {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--space-3);
  justify-items: start;
  /* O texto anima à parte: aparece depois de o bloco de cor chegar ao lugar */
  view-transition-name: opp-hero-content;
}

.detail-head h1 {
  max-width: 820px;
  font-size: var(--text-3xl);
  color: inherit;
}

.detail-head__back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  font-size: var(--text-sm);
  font-weight: 600;
  color: inherit;
  opacity: 0.9;
}

.detail-head__back:hover {
  color: inherit;
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.detail-head__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.detail-head__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
  background: rgb(255 255 255 / 0.18);
  font-family: var(--font-display);
  font-size: var(--text-xs);
  font-weight: 600;
}


.detail-head__org {
  opacity: 0.9;
}

.detail {
  display: grid;
  gap: var(--space-6);
  padding-block: var(--space-7) var(--space-8);
}

@media (min-width: 960px) {
  .detail {
    grid-template-columns: 1fr 360px;
    align-items: start;
  }
}

.detail__main {
  display: grid;
  gap: var(--space-6);
}

/* Conteúdo entra em cascata, ligeiramente depois do cabeçalho */
.detail__main > *,
.detail__aside {
  --kc-rise: 12px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.detail__main > :nth-child(1) { animation-delay: 0.12s; }
.detail__main > :nth-child(2) { animation-delay: 0.2s; }
.detail__main > :nth-child(3) { animation-delay: 0.28s; }
.detail__aside { animation-delay: 0.18s; }

.detail__main section {
  display: grid;
  gap: var(--space-3);
}

.detail__main h2 {
  font-size: var(--text-xl);
}

.detail__lead {
  font-size: var(--text-lg);
  font-weight: 600;
}

.detail__reqs {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.detail__reqs li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.detail__reqs span {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--kc-mint);
  color: var(--kc-forest);
}

.detail__org {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.detail__org h3 {
  font-size: var(--text-lg);
}

.detail__avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--kc-forest);
  color: var(--kc-white);
  font-family: var(--font-display);
  font-weight: 700;
}

@media (min-width: 960px) {
  .detail__aside {
    position: sticky;
    top: calc(var(--header-h) + var(--space-4));
    margin-top: calc(var(--space-8) * -1.25);
  }
}

.info {
  display: grid;
  gap: var(--space-4);
  box-shadow: var(--shadow-lg);
}

.info__list {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.info__list li {
  display: flex;
  gap: var(--space-3);
}

.info__list li > :first-child {
  margin-top: 2px;
  color: var(--color-secondary);
}

.info__list div {
  display: grid;
  line-height: 1.35;
}

.info__list small {
  color: var(--color-text-muted);
}

.info__list strong::first-letter {
  text-transform: uppercase;
}

.info__progress {
  height: 8px;
  border-radius: var(--radius-full);
  background: var(--kc-mint);
  overflow: hidden;
}

.info__progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--kc-teal), var(--kc-forest));
  transform-origin: left;
  animation: kc-grow-x 1.2s var(--ease-out) 0.45s backwards;
}

.info__success {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: var(--kc-mint);
  color: var(--kc-forest);
  font-size: var(--text-sm);
}

/* Visto num círculo: o círculo "salta" e o traço do visto é desenhado */
.info__check {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--kc-forest);
  color: var(--kc-white);
  animation: kc-pop 0.5s var(--ease-spring) 0.1s backwards;
}

.info__check :deep(path) {
  stroke-dasharray: 24;
  stroke-dashoffset: 24;
  animation: kc-draw 0.45s var(--ease-out) 0.3s forwards;
}

.info__note {
  margin-top: calc(var(--space-2) * -1);
  font-size: var(--text-xs);
  text-align: center;
  color: var(--color-text-muted);
}
</style>
