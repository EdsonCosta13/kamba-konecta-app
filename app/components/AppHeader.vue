<script setup lang="ts">
const { isLoggedIn } = useAuth()
const route = useRoute()
const open = ref(false)
const scrolled = ref(false)

const links = [
  { label: 'Início', to: '/' },
  { label: 'Oportunidades', to: '/oportunidades' },
  { label: 'Impacto', to: '/impacto' },
  { label: 'Histórias', to: '/historias' },
  { label: 'Sobre nós', to: '/sobre' },
]

// Na página inicial o cabeçalho fica transparente por cima da fotografia do hero,
// até a pessoa fazer scroll ou abrir o menu.
const overlay = computed(() => route.path === '/' && !scrolled.value && !open.value)

watch(() => route.fullPath, () => (open.value = false))

function onScroll() {
  scrolled.value = window.scrollY > 8
}

// Esc fecha o menu móvel
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) open.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header
    class="header"
    :class="{ 'header--scrolled': scrolled, 'header--open': open, 'header--overlay': overlay }"
  >
    <div class="container header__inner">
      <NuxtLink to="/" class="header__brand" aria-label="Kamba Konecta — página inicial">
        <AppLogo :height="50" />
      </NuxtLink>

      <nav id="main-nav" class="header__nav" aria-label="Navegação principal">
        <ul class="header__links">
          <li v-for="(link, i) in links" :key="link.to" :style="{ '--i': i }">
            <!-- Âncoras (/#...) não devem ficar "activas" só por estarmos na página inicial -->
            <NuxtLink
              :to="link.to"
              class="header__link"
              :exact-active-class="link.to.includes('#') ? 'is-anchor' : undefined"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
        <div class="header__actions">
          <template v-if="isLoggedIn">
            <BaseButton to="/painel" variant="primary" size="sm">
              <AppIcon name="dashboard" :size="16" /> O meu painel
            </BaseButton>
          </template>
          <template v-else>
            <BaseButton to="/entrar" variant="ghost" size="sm">Entrar</BaseButton>
            <BaseButton to="/registar" variant="accent" size="sm">Quero ser voluntário</BaseButton>
          </template>
        </div>
      </nav>

      <button
        type="button"
        class="header__toggle"
        :aria-expanded="open"
        aria-controls="main-nav"
        @click="open = !open"
      >
        <!-- Três traços que se transformam num ✕ -->
        <span class="burger" aria-hidden="true"><span /><span /><span /></span>
        <span class="sr-only">{{ open ? 'Fechar menu' : 'Abrir menu' }}</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgb(247 245 239 / 0.86);
  backdrop-filter: saturate(1.4) blur(12px);
  border-bottom: 1px solid transparent;
  transition:
    background-color var(--dur-base) var(--ease),
    border-color var(--dur-base) var(--ease),
    box-shadow var(--dur-base) var(--ease);
  /* Nome próprio na transição entre páginas: o cabeçalho fica parado, só o conteúdo muda */
  view-transition-name: site-header;
}

.header--scrolled {
  border-bottom-color: var(--color-border);
  box-shadow: 0 4px 18px rgb(38 51 46 / 0.05);
}

/* ---------- Sobre o hero da página inicial ---------- */
.header--overlay {
  background: transparent;
  backdrop-filter: none;
}

/* O hero começa 10 px abaixo do topo: desce-se o conteúdo para o logótipo ficar dentro da fotografia */
.header__inner {
  transition: translate var(--dur-base) var(--ease-out);
}

@media (min-width: 768px) {
  .header--overlay .header__inner {
    translate: 0 8px;
  }
}

/* Logótipo em branco (versão invertida) para se ler sobre a fotografia */
.header__brand :deep(.logo__img) {
  transition: filter var(--dur-base) var(--ease);
}

.header--overlay .header__brand :deep(.logo__img) {
  filter: brightness(0) invert(1) drop-shadow(0 1px 6px rgb(0 0 0 / 0.25));
}

.header--overlay .header__link,
.header--overlay .header__toggle {
  color: var(--kc-white);
  text-shadow: 0 1px 8px rgb(0 0 0 / 0.3);
}

.header--overlay .header__link:hover,
.header--overlay .header__link.router-link-exact-active,
.header--overlay .header__toggle:hover {
  background: rgb(255 255 255 / 0.16);
  color: var(--kc-white);
}

.header--overlay .header__actions :deep(.btn--ghost) {
  --btn-fg: var(--kc-white);
  --btn-bg-hover: rgb(255 255 255 / 0.16);
}

.header--overlay .header__actions :deep(.btn--primary) {
  --btn-bg: var(--kc-white);
  --btn-bg-hover: var(--kc-mint);
  --btn-fg: var(--kc-forest);
}

.header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  height: var(--header-h);
}

.header__brand {
  display: inline-flex;
  border-radius: var(--radius-sm);
}

.header__nav {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}

.header__links {
  display: flex;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.header__link {
  display: block;
  padding: 0.5rem 0.8rem;
  border-radius: var(--radius-full);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
  transition:
    background-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease),
    scale var(--dur-fast) var(--ease);
}

.header__link:active {
  scale: 0.96;
}

.header__link:hover {
  background: var(--kc-mint);
  color: var(--color-primary);
}

.header__link.router-link-exact-active {
  color: var(--color-primary);
  background: var(--kc-mint);
}

.header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.header__toggle {
  display: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-primary);
  cursor: pointer;
  transition: background-color var(--dur-base) var(--ease);
}

.header__toggle:hover {
  background: var(--kc-mint);
}

/* Ícone de menu: os traços de cima e de baixo rodam até formar um ✕, o do meio encolhe */
.burger {
  position: relative;
  display: block;
  width: 22px;
  height: 16px;
}

.burger span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition:
    translate 0.35s var(--ease-out),
    rotate 0.35s var(--ease-out),
    scale 0.25s var(--ease),
    opacity 0.2s var(--ease);
}

.burger span:nth-child(1) { top: 0; }
.burger span:nth-child(2) { top: 7px; }
.burger span:nth-child(3) { top: 14px; }

.header--open .burger span:nth-child(1) {
  translate: 0 7px;
  rotate: 45deg;
}

.header--open .burger span:nth-child(2) {
  opacity: 0;
  scale: 0.2 1;
}

.header--open .burger span:nth-child(3) {
  translate: 0 -7px;
  rotate: -45deg;
}

@media (max-width: 960px) {
  .header__toggle {
    display: inline-grid;
    place-items: center;
  }

  /* O menu desliza e desvanece em vez de aparecer de repente.
     visibility: hidden (com atraso ao fechar) tira os links da navegação por teclado. */
  .header__nav {
    position: absolute;
    top: var(--header-h);
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-4) var(--space-5);
    background: var(--color-bg);
    border-bottom: 1px solid var(--color-border);
    box-shadow: var(--shadow-md);
    opacity: 0;
    visibility: hidden;
    translate: 0 -10px;
    transition:
      opacity 0.2s var(--ease),
      translate 0.25s var(--ease),
      visibility 0s linear 0.25s;
  }

  .header--open .header__nav {
    opacity: 1;
    visibility: visible;
    translate: 0 0;
    transition:
      opacity 0.25s var(--ease),
      translate 0.4s var(--ease-out),
      visibility 0s;
  }

  /* Links e botões entram em cascata quando o menu abre */
  .header--open .header__links li,
  .header--open .header__actions > * {
    --kc-rise: 8px;
    animation: kc-fade-up 0.4s var(--ease-out) backwards;
    animation-delay: calc(var(--i, 0) * 40ms + 60ms);
  }

  .header--open .header__actions > :nth-child(1) { --i: 5; }
  .header--open .header__actions > :nth-child(2) { --i: 6; }

  .header__links {
    flex-direction: column;
  }

  .header__link {
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    font-size: var(--text-base);
  }

  .header__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .header__actions :deep(.btn) {
    padding-block: 0.75rem;
    font-size: var(--text-sm);
  }
}
</style>
