<script setup lang="ts">
import type { MyApplication, Opportunity } from '#shared/types'

const route = useRoute()
const { user, isLoggedIn, isVolunteer, sessionExpired } = useAuth()
const { getCategory } = useCatalog()
const api = usePublicApi()

const [
  { data: opportunity, error, refresh: refreshOpportunity },
  { data: myApplications, refresh: refreshMyApplications },
] = await Promise.all([
  // Pedida pelo navegador directamente à API (ver usePublicApi)
  useFetch<Opportunity>(`/opportunities/${route.params.id}`, api.options),
  // O voluntário vê aqui o estado da sua candidatura a esta oportunidade. As canceladas não
  // contam: depois de cancelar, pode candidatar-se outra vez (RN-36).
  useFetch<MyApplication[]>('/api/me/applications', {
    query: { status: 'pendente,confirmada,recusada,concluida' },
    immediate: isVolunteer.value,
    default: () => [],
  }),
])

// Ao navegar no site, a página espera pela oportunidade: um erro (404, API parada) mostra logo a
// página de erro. No primeiro carregamento, a oportunidade chega depois de a página aparecer.
if (error.value) throw pageError(error.value, 'Oportunidade não encontrada')
watch(error, (value) => {
  if (value) showError(pageError(value, 'Oportunidade não encontrada'))
})

// Só se lê dentro do v-if="opportunity" do template
const opp = computed(() => opportunity.value!)
const category = computed(() => getCategory(opp.value.category))
const tone = computed(() => categoryTone(opp.value.category))
const left = computed(() => spotsLeft(opp.value.spots, opp.value.spotsTaken))
const filled = computed(() => Math.round((opp.value.spotsTaken / opp.value.spots) * 100))

// Ao voltar à lista, o cabeçalho encolhe até ao cartão desta oportunidade.
const activeOpportunity = useActiveOpportunity()
watch(
  opportunity,
  (value) => {
    if (value) activeOpportunity.value = value.id
  },
  { immediate: true },
)

useSeoMeta({
  title: () => opportunity.value?.title ?? 'Oportunidade',
  description: () => opportunity.value?.summary,
  ogDescription: () => opportunity.value?.summary,
})

// A candidatura activa desta conta (só há uma que não esteja cancelada, RN-36)
const application = computed(() =>
  myApplications.value?.find((a) => a.opportunity.id === opportunity.value?.id && a.status !== 'cancelada'),
)
const isOwner = computed(() => !!user.value?.organization && user.value.organization.id === opp.value.organization.id)

// O que o cartão lateral mostra, do caso mais específico para o mais geral
const state = computed(() => {
  if (application.value) return application.value.status
  if (isOwner.value) return 'owner'
  if (user.value?.role === 'organizacao') return 'organization'
  if (hasTakenPlace(opp.value)) return 'past'
  if (left.value === 0) return 'full'
  return 'open'
})

const message = ref('')
const applying = ref(false)
const cancelling = ref(false)
const actionError = ref('')

async function apply() {
  if (!isLoggedIn.value) {
    return navigateTo({ path: '/entrar', query: { redirect: route.fullPath } })
  }
  applying.value = true
  actionError.value = ''
  try {
    const created = await $fetch<MyApplication>('/api/applications', {
      method: 'POST',
      body: { opportunityId: opp.value.id, message: message.value.trim() || undefined },
    })
    opportunity.value = created.opportunity
    myApplications.value = [...(myApplications.value ?? []), created]
    message.value = ''
  } catch (err) {
    await showActionError(err)
  } finally {
    applying.value = false
  }
}

async function cancel() {
  const current = application.value
  if (!current || !confirm('Cancelar a tua candidatura? A vaga fica livre para outra pessoa.')) return
  cancelling.value = true
  actionError.value = ''
  try {
    const updated = await $fetch<MyApplication>(`/api/applications/${current.id}/cancel`, { method: 'POST' })
    opportunity.value = updated.opportunity
    myApplications.value = (myApplications.value ?? []).map((a) => (a.id === updated.id ? updated : a))
  } catch (err) {
    await showActionError(err)
  } finally {
    cancelling.value = false
  }
}

async function showActionError(err: unknown) {
  if (apiStatus(err) === 401) return sessionExpired()
  // 409: vagas esgotadas, já decorreu, já te candidataste, não é possível cancelar… As vagas ou a
  // candidatura mudaram entretanto (noutro separador, ou a organização concluiu-a): mostra-se o estado actual.
  actionError.value = apiErrorMessage(err)
  if (apiStatus(err) === 409) await Promise.all([refreshOpportunity(), isVolunteer.value && refreshMyApplications()])
}
</script>

<template>
  <div v-if="opportunity">
    <section class="detail-head" :class="`detail-head--${tone}`">
      <!-- A mesma imagem do cartão: na transição, a imagem do cartão cresce até aqui -->
      <OpportunityPhoto :opportunity="opp" loading="eager" sizes="100vw" class="detail-head__photo" />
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

        <!-- Todas as imagens que a organização enviou (a primeira é a capa, a do cabeçalho) -->
        <section v-if="opp.images.length">
          <h2>Fotografias</h2>
          <OpportunityGallery :images="opp.images" :title="opp.title" />
        </section>

        <section v-if="opp.requirements.length">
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
            <NuxtLink :to="{ path: '/oportunidades', query: { organizacao: opp.organization.id } }" class="detail__org-link">
              Ver todas as oportunidades <AppIcon name="arrow-right" :size="14" />
            </NuxtLink>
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
            <div v-if="state === 'pendente' || state === 'confirmada'" key="ok" class="info__status">
              <div class="info__success" role="status">
                <span class="info__check"><AppIcon name="check" :size="20" /></span>
                <span v-if="state === 'pendente'">
                  <strong>Candidatura enviada!</strong> A organização vai contactar-te em breve.
                </span>
                <span v-else><strong>Candidatura confirmada!</strong> A organização conta contigo.</span>
              </div>
              <BaseButton variant="ghost" size="sm" :loading="cancelling" @click="cancel">Cancelar candidatura</BaseButton>
            </div>

            <div v-else-if="state === 'concluida'" key="done" class="info__success" role="status">
              <span class="info__check"><AppIcon name="check" :size="20" /></span>
              <span>
                <strong>Participação concluída.</strong>
                Contaste com {{ application?.hours }} {{ application?.hours === 1 ? 'hora' : 'horas' }} de voluntariado.
              </span>
            </div>

            <p v-else-if="state === 'recusada'" key="rejected" class="info__notice" role="status">
              A organização não aceitou a tua candidatura a esta oportunidade.
            </p>

            <div v-else-if="state === 'owner'" key="owner" class="info__status">
              <BaseButton :to="`/painel/oportunidades/${opp.id}`" variant="primary" size="lg" block>
                <AppIcon name="users" :size="18" /> Gerir candidaturas
              </BaseButton>
              <p class="info__note">Esta oportunidade é da tua organização.</p>
            </div>

            <div v-else key="apply" class="info__status">
              <BaseTextarea
                v-if="isVolunteer && state === 'open'"
                v-model="message"
                label="Mensagem para a organização (opcional)"
                placeholder="Porque queres participar, a tua experiência…"
                :rows="3"
                :maxlength="500"
              />
              <BaseButton
                variant="accent"
                size="lg"
                block
                :disabled="state !== 'open'"
                :loading="applying"
                @click="apply"
              >
                <template v-if="state === 'past'">Esta oportunidade já decorreu</template>
                <template v-else-if="state === 'full'">Vagas esgotadas</template>
                <template v-else>{{ applying ? 'A enviar…' : 'Quero participar' }}</template>
              </BaseButton>
            </div>
          </Transition>
          <Transition name="kc-fade">
            <p v-if="actionError" class="info__error" role="alert">{{ actionError }}</p>
          </Transition>
          <Transition name="kc-fade">
            <p v-if="state === 'organization'" class="info__note">Só as contas de voluntário se podem candidatar.</p>
            <p v-else-if="!isLoggedIn && state === 'open'" class="info__note">Vais precisar de iniciar sessão.</p>
          </Transition>
        </BaseCard>
      </aside>
    </div>
  </div>

  <!-- Primeiro carregamento: a página aparece logo e a oportunidade chega da API a seguir -->
  <div v-else>
    <section class="detail-head">
      <div class="container">
        <NuxtLink to="/oportunidades" class="detail-head__back">
          <AppIcon name="arrow-left" :size="16" /> Todas as oportunidades
        </NuxtLink>
        <p class="detail-head__loading" aria-live="polite">A carregar a oportunidade…</p>
      </div>
    </section>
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

.detail-head__loading {
  margin: var(--space-5) 0 0;
  font-size: 1.25rem;
  animation: kc-detail-loading 1.2s var(--ease) infinite alternate;
}

@keyframes kc-detail-loading {
  from { opacity: 0.45; }
  to { opacity: 0.9; }
}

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

.detail__org-link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-top: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 700;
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

.info__status {
  display: grid;
  gap: var(--space-3);
}

.info__notice {
  padding: var(--space-4);
  border-radius: var(--radius-md);
  background: #eeece6;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.info__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
}

.info__note {
  margin-top: calc(var(--space-2) * -1);
  font-size: var(--text-xs);
  text-align: center;
  color: var(--color-text-muted);
}
</style>
