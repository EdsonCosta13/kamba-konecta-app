<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const notFound = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => (notFound.value ? 'Página não encontrada' : 'Algo correu mal') })

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout>
    <section class="error">
      <div class="container error__inner">
        <AppLogo mark :height="96" alt="" />
        <p class="error__code">{{ error.statusCode }}</p>
        <h1>{{ notFound ? 'Esta página perdeu-se pelo caminho' : 'Algo correu mal' }}</h1>
        <p class="muted">
          {{
            notFound
              ? 'A página que procuras não existe ou foi movida. Mas há muitas causas à tua espera!'
              : 'Ocorreu um erro inesperado. Tenta novamente dentro de instantes.'
          }}
        </p>
        <div class="error__actions">
          <BaseButton @click="goHome">Voltar ao início</BaseButton>
          <BaseButton variant="outline" @click="clearError({ redirect: '/oportunidades' })">Ver oportunidades</BaseButton>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.error {
  padding-block: var(--space-9);
}

.error__inner {
  display: grid;
  justify-items: center;
  gap: var(--space-4);
  max-width: 620px;
  text-align: center;
}

/* O "K" cai e balança, como quem se perdeu; o resto entra em cascata */
.error__inner > :first-child {
  animation: lost 1.2s var(--ease-out) backwards;
}

.error__inner > :not(:first-child) {
  --kc-rise: 12px;
  animation: kc-fade-up 0.6s var(--ease-out) backwards;
}

.error__inner > :nth-child(2) { animation-delay: 0.25s; }
.error__inner > :nth-child(3) { animation-delay: 0.32s; }
.error__inner > :nth-child(4) { animation-delay: 0.39s; }
.error__inner > :nth-child(5) { animation-delay: 0.46s; }

@keyframes lost {
  0% { opacity: 0; translate: 0 -40px; rotate: -12deg; }
  45% { opacity: 1; translate: 0 0; rotate: 8deg; }
  70% { rotate: -4deg; }
  100% { rotate: 0deg; }
}

.error__code {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--color-secondary);
}

.error h1 {
  font-size: var(--text-3xl);
}

.error__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin-top: var(--space-3);
}
</style>
