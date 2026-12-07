<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Entrar' })

const route = useRoute()
const { login } = useAuth()
const { showDemoAccounts } = useRuntimeConfig().public

const email = ref('')
const password = ref('')
const errors = reactive({ email: '', password: '' })
const formError = ref('')
const loading = ref(false)

const demoAccounts = [
  { label: 'Voluntária', email: 'voluntario@example.com' },
  { label: 'Organização', email: 'organizacao@example.com' },
]

function validate() {
  errors.email = /^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Introduz um email válido.'
  // Sem mínimo de caracteres: as regras de força só se aplicam ao criar a conta (RN-10)
  errors.password = password.value ? '' : 'Introduz a palavra-passe.'
  return !errors.email && !errors.password
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  formError.value = ''
  try {
    await login(email.value.trim(), password.value)
    await navigateTo(safeRedirect(route.query.redirect))
  } catch (error) {
    // 400: um problema por campo ("email: Formato do endereço de e-mail inválido")
    const fields = apiFieldErrors(error)
    errors.email = fields.email ?? ''
    errors.password = fields.password ?? ''
    // 401 "Email ou palavra-passe incorrectos", 429 com demasiadas tentativas…
    if (!errors.email && !errors.password) formError.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function fillDemo(address: string) {
  email.value = address
  password.value = 'kamba2026'
  errors.email = ''
  errors.password = ''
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
      <p v-if="formError" class="auth-form__error" role="alert">{{ formError }}</p>
      <BaseButton type="submit" size="lg" block :loading="loading">Entrar</BaseButton>
    </form>

    <p class="auth-form__alt">
      Ainda não tens conta? <NuxtLink to="/registar">Criar conta</NuxtLink>
    </p>
    <div v-if="showDemoAccounts" class="auth-form__demo">
      <p>Contas de demonstração (palavra-passe <strong>kamba2026</strong>):</p>
      <ul>
        <li v-for="account in demoAccounts" :key="account.email">
          <button type="button" @click="fillDemo(account.email)">{{ account.label }}: {{ account.email }}</button>
        </li>
      </ul>
    </div>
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

.auth-form__error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
  animation: kc-fade-down 0.25s var(--ease-out);
}

.auth-form__demo {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--kc-amber-soft);
  font-size: var(--text-xs);
  color: #6b4a12;
}

.auth-form__demo ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.auth-form__demo button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
</style>
