<script setup lang="ts">
const { brand } = useAppConfig()
</script>

<template>
  <div class="auth">
    <aside class="auth__brand">
      <NuxtLink to="/" aria-label="Voltar à página inicial" class="auth__logo">
        <AppLogo variant="badge" :height="44" />
      </NuxtLink>
      <div class="auth__message">
        <p class="auth__quote">{{ brand.tagline }}</p>
        <p class="auth__desc">{{ brand.description }}</p>
      </div>
      <ul class="auth__points">
        <li><AppIcon name="check" :size="18" /> Encontra causas perto de ti</li>
        <li><AppIcon name="check" :size="18" /> Regista as tuas horas de voluntariado</li>
        <li><AppIcon name="check" :size="18" /> Liga-te a organizações da tua comunidade</li>
      </ul>
    </aside>

    <main id="conteudo" class="auth__main">
      <div class="auth__card">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100vh;
}

@media (min-width: 960px) {
  .auth {
    grid-template-columns: minmax(380px, 5fr) 7fr;
    grid-template-rows: 1fr;
  }
}

.auth__brand {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding: var(--space-6) var(--space-5);
  background: var(--kc-forest);
  color: rgb(255 255 255 / 0.85);
  overflow: hidden;
  /* Entre "Entrar" e "Criar conta" o painel verde fica parado; só o formulário muda */
  view-transition-name: auth-brand;
}

@media (min-width: 960px) {
  .auth__brand {
    justify-content: space-between;
    padding: var(--space-7);
  }
}

/* Arcos decorativos verde-azulado e âmbar */
.auth__brand::before,
.auth__brand::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

/* Os arcos "respiram" devagar, em contratempo */
.auth__brand::before,
.auth__brand::after {
  animation: kc-breathe 9s ease-in-out infinite;
}

.auth__brand::after {
  animation-delay: -4.5s;
}

.auth__brand::before {
  right: -130px;
  bottom: -130px;
  width: 300px;
  height: 300px;
  border: 36px solid var(--kc-amber);
}

.auth__brand::after {
  right: -55px;
  bottom: -55px;
  width: 170px;
  height: 170px;
  border: 24px solid var(--kc-teal);
}

/* Em ecrãs pequenos os arcos encolhem para não passarem por trás do texto */
@media (max-width: 959px) {
  .auth__brand::before {
    right: -110px;
    bottom: -130px;
    width: 220px;
    height: 220px;
    border-width: 26px;
  }

  .auth__brand::after {
    right: -50px;
    bottom: -70px;
    width: 130px;
    height: 130px;
    border-width: 18px;
  }

  .auth__message {
    max-width: 78%;
  }

  .auth__quote {
    font-size: var(--text-2xl);
  }
}

.auth__logo {
  position: relative;
  z-index: 1;
  align-self: flex-start;
  border-radius: var(--radius-sm);
}

.auth__message {
  position: relative;
  z-index: 1;
  animation: kc-fade-up 0.8s var(--ease-out) 0.1s backwards;
  display: grid;
  gap: var(--space-4);
  max-width: 440px;
}

.auth__quote {
  font-family: var(--font-display);
  font-size: var(--text-3xl);
  font-weight: 700;
  line-height: 1.15;
  color: var(--kc-white);
}

.auth__desc {
  display: none;
}

.auth__points {
  position: relative;
  z-index: 1;
  display: none;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.auth__points li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  --kc-rise: 10px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.auth__points li:nth-child(1) { animation-delay: 0.3s; }
.auth__points li:nth-child(2) { animation-delay: 0.4s; }
.auth__points li:nth-child(3) { animation-delay: 0.5s; }

.auth__points :deep(svg) {
  color: var(--kc-amber);
}

@media (min-width: 960px) {
  .auth__desc { display: block; }
  .auth__points { display: grid; }
}

.auth__main {
  display: grid;
  place-items: start center;
  padding: var(--space-6) var(--space-4);
}

@media (min-width: 960px) {
  .auth__main {
    place-items: center;
  }
}

.auth__card {
  --kc-rise: 14px;
  animation: kc-fade-up 0.7s var(--ease-out) 0.15s backwards;
  width: 100%;
  max-width: 440px;
}
</style>
