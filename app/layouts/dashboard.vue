<script setup lang="ts">
const { user, isOrganization, logout } = useAuth()

const nav = computed(() => [
  { label: 'Visão geral', to: '/painel', icon: 'dashboard' },
  isOrganization.value
    ? { label: 'Publicar oportunidade', to: '/painel/oportunidades/nova', icon: 'sparkle' }
    : { label: 'As minhas candidaturas', to: '/painel/candidaturas', icon: 'hand' },
  { label: 'Oportunidades', to: '/oportunidades', icon: 'search' },
  { label: 'Sobre nós', to: '/sobre', icon: 'heart' },
])

// Uma organização aparece com as iniciais dela (as mesmas dos cartões das oportunidades)
const avatar = computed(() => user.value?.organization?.initials ?? initials(user.value?.name ?? 'KC'))
</script>

<template>
  <div class="dash">
    <a href="#conteudo" class="skip-link">Saltar para o conteúdo</a>

    <aside class="dash__sidebar">
      <NuxtLink to="/" class="dash__logo" aria-label="Kamba Konecta — página inicial">
        <AppLogo :height="42" />
      </NuxtLink>

      <nav aria-label="Menu do painel" class="dash__nav">
        <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="dash__link">
          <AppIcon :name="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div v-if="isOrganization" class="dash__cta">
        <p><strong>Precisas de mais mãos?</strong></p>
        <p>Publica uma oportunidade e recebe candidaturas de voluntários.</p>
        <BaseButton to="/painel/oportunidades/nova" variant="accent" size="sm" block>Publicar oportunidade</BaseButton>
      </div>
      <div v-else class="dash__cta">
        <p><strong>Tens uma organização?</strong></p>
        <p>Publica oportunidades e encontra voluntários.</p>
        <BaseButton to="/registar?tipo=organizacao" variant="accent" size="sm" block>Registar organização</BaseButton>
      </div>
    </aside>

    <div class="dash__body">
      <header class="dash__topbar">
        <div class="dash__user">
          <span class="dash__avatar" aria-hidden="true">{{ avatar }}</span>
          <span class="dash__user-text">
            <strong>{{ user?.name }}</strong>
            <small>{{ user?.role === 'organizacao' ? 'Organização' : 'Voluntário' }}</small>
          </span>
        </div>
        <BaseButton variant="ghost" size="sm" @click="logout">
          <AppIcon name="log-out" :size="16" /> Terminar sessão
        </BaseButton>
      </header>

      <main id="conteudo" class="dash__main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.dash {
  display: grid;
  min-height: 100vh;
}

@media (min-width: 960px) {
  .dash {
    grid-template-columns: 264px 1fr;
  }
}

.dash__sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-4);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

@media (min-width: 960px) {
  .dash__sidebar {
    position: sticky;
    top: 0;
    height: 100vh;
    padding: var(--space-5) var(--space-4);
    border-bottom: 0;
    border-right: 1px solid var(--color-border);
  }
}

.dash__logo {
  align-self: flex-start;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

.dash__nav {
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
}

@media (min-width: 960px) {
  .dash__nav {
    flex-direction: column;
  }
}

.dash__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0.65rem 0.9rem;
  border-radius: var(--radius-md);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  transition:
    background-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease),
    translate var(--dur-base) var(--ease-out);
}

@media (min-width: 960px) {
  .dash__link:hover {
    translate: 3px 0;
  }
}

.dash__link:hover {
  background: var(--kc-mint);
  color: var(--color-primary);
}

.dash__link.router-link-exact-active {
  background: var(--kc-forest);
  color: var(--kc-white);
}

.dash__cta {
  display: none;
  gap: var(--space-2);
  margin-top: auto;
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--kc-mint);
  font-size: var(--text-sm);
}

.dash__cta strong {
  font-family: var(--font-display);
  color: var(--color-primary);
}

.dash__cta :deep(.btn) {
  margin-top: var(--space-2);
}

@media (min-width: 960px) {
  .dash__cta {
    display: grid;
  }
}

.dash__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dash__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  background: rgb(247 245 239 / 0.9);
}

@media (min-width: 768px) {
  .dash__topbar {
    padding-inline: var(--space-6);
  }
}

.dash__user {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.dash__avatar {
  animation: kc-pop 0.5s var(--ease-spring) 0.15s backwards;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--kc-amber);
  color: var(--kc-charcoal);
  font-family: var(--font-display);
  font-weight: 700;
}

.dash__user-text {
  display: grid;
  min-width: 0;
  line-height: 1.25;
}

.dash__user-text strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dash__user-text small {
  color: var(--color-text-muted);
}

.dash__main {
  flex: 1;
  padding: var(--space-5) var(--space-4) var(--space-7);
}

@media (min-width: 768px) {
  .dash__main {
    padding: var(--space-6);
  }
}
</style>
