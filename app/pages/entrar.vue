<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Entrar' })

const route = useRoute()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const errors = reactive({ email: '', password: '' })
const loading = ref(false)

function validate() {
  errors.email = /^\S+@\S+\.\S+$/.test(email.value) ? '' : 'Introduz um email válido.'
  errors.password = password.value.length >= 6 ? '' : 'A palavra-passe tem pelo menos 6 caracteres.'
  return !errors.email && !errors.password
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  await login(email.value, password.value)
  await navigateTo(safeRedirect(route.query.redirect))
}
</script>

<template>
  <div class="auth-form">
    <header>
      <h1>Bem-vindo de volta</h1>
      <p class="muted">Entra para acompanhar as tuas candidaturas e horas de voluntariado.</p>
    </header>

    <form novalidate @submit.prevent="onSubmit">
      <BaseInput
        v-model="email"
        label="Email"
        type="email"
        icon="mail"
        autocomplete="email"
        placeholder="nome@exemplo.com"
        required
        :error="errors.email"
      />
      <BaseInput
        v-model="password"
        label="Palavra-passe"
        type="password"
        autocomplete="current-password"
        required
        :error="errors.password"
      />
      <BaseButton type="submit" size="lg" block :loading="loading">Entrar</BaseButton>
    </form>

    <p class="auth-form__alt">
      Ainda não tens conta? <NuxtLink to="/registar">Criar conta</NuxtLink>
    </p>
    <p class="auth-form__demo">Modo demonstração: qualquer email e palavra-passe (6+ caracteres) funcionam.</p>
  </div>
</template>

<style scoped>
.auth-form {
  display: grid;
  gap: var(--space-5);
}

.auth-form header {
  display: grid;
  gap: var(--space-2);
}

.auth-form h1 {
  font-size: var(--text-3xl);
}

.auth-form form {
  display: grid;
  gap: var(--space-4);
}

.auth-form__alt {
  text-align: center;
}

.auth-form__alt a {
  font-weight: 700;
}

.auth-form__demo {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--kc-amber-soft);
  font-size: var(--text-xs);
  color: #6b4a12;
}
</style>
