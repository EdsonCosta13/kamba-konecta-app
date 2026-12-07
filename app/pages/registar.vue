<script setup lang="ts">
import type { UserRole } from '#shared/types'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Criar conta' })

const route = useRoute()
const { register } = useAuth()

const role = ref<UserRole>(route.query.tipo === 'organizacao' ? 'organizacao' : 'voluntario')
const name = ref('')
const email = ref('')
const password = ref('')
const terms = ref(false)
const errors = reactive({ name: '', email: '', password: '', terms: '' })
const formError = ref('')
const loading = ref(false)

const roles: { value: UserRole; label: string; icon: string; text: string }[] = [
  { value: 'voluntario', label: 'Voluntário', icon: 'heart', text: 'Quero ajudar' },
  { value: 'organizacao', label: 'Organização', icon: 'building', text: 'Procuro voluntários' },
]

const nameLabel = computed(() => (role.value === 'organizacao' ? 'Nome da organização' : 'Nome completo'))

// As mesmas regras que a API aplica (secção 5 das regras de negócio)
function validate() {
  const trimmed = name.value.trim()
  errors.name = trimmed.length < 2 ? 'Indica o nome.' : trimmed.length > 120 ? 'Usa no máximo 120 caracteres.' : ''
  errors.email = /^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Introduz um email válido.'
  errors.password =
    password.value.length < 6 ? 'Usa pelo menos 6 caracteres.' : password.value.length > 200 ? 'Usa no máximo 200 caracteres.' : ''
  errors.terms = terms.value ? '' : 'Tens de aceitar os termos para continuar.'
  return !Object.values(errors).some(Boolean)
}

async function onSubmit() {
  if (!validate()) return
  loading.value = true
  formError.value = ''
  try {
    await register({ name: name.value.trim(), email: email.value.trim(), password: password.value, role: role.value })
    await navigateTo(safeRedirect(route.query.redirect))
  } catch (error) {
    showErrors(error)
  } finally {
    loading.value = false
  }
}

function showErrors(error: unknown) {
  // 409: "Já existe uma conta com este email"
  if (apiStatus(error) === 409) {
    errors.email = apiErrorMessage(error)
    return
  }
  // 400: um problema por campo ("email: Email inválido")
  const fields = apiFieldErrors(error)
  errors.name = fields.name ?? ''
  errors.email = fields.email ?? ''
  errors.password = fields.password ?? ''
  errors.terms = fields.acceptTerms ?? ''
  if (!Object.values(errors).some(Boolean)) formError.value = apiErrorMessage(error)
}
</script>

<template>
  <div class="auth-form">
    <header>
      <h1>Cria a tua conta</h1>
      <p class="muted">Junta-te a uma comunidade que transforma boas intenções em acções.</p>
    </header>

    <fieldset class="roles">
      <legend class="sr-only">Tipo de conta</legend>
      <label v-for="r in roles" :key="r.value" class="roles__option" :class="{ 'roles__option--active': role === r.value }">
        <input v-model="role" type="radio" name="role" :value="r.value" class="sr-only" />
        <AppIcon :name="r.icon" :size="22" />
        <strong>{{ r.label }}</strong>
        <small>{{ r.text }}</small>
      </label>
    </fieldset>

    <form novalidate @submit.prevent="onSubmit">
      <BaseInput
        v-model="name"
        :label="nameLabel"
        :autocomplete="role === 'organizacao' ? 'organization' : 'name'"
        required
        :error="errors.name"
      />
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
        autocomplete="new-password"
        hint="Mínimo de 6 caracteres."
        required
        :error="errors.password"
      />

      <div class="terms">
        <label>
          <input v-model="terms" type="checkbox" :aria-invalid="!!errors.terms || undefined" />
          <span>Aceito os termos de utilização e a política de privacidade.</span>
        </label>
        <p v-if="errors.terms" class="terms__error">{{ errors.terms }}</p>
      </div>

      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

      <BaseButton type="submit" variant="primary" size="lg" block :loading="loading">Criar conta</BaseButton>
    </form>

    <p class="auth-form__alt">Já tens conta? <NuxtLink to="/entrar">Entrar</NuxtLink></p>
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

.roles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  border: 0;
}

.roles__option {
  display: grid;
  gap: var(--space-1);
  justify-items: start;
  padding: var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    border-color var(--dur-base) var(--ease),
    background-color var(--dur-base) var(--ease),
    color var(--dur-base) var(--ease),
    scale var(--dur-fast) var(--ease);
}

.roles__option:active {
  scale: 0.97;
}

.roles__option:hover {
  border-color: var(--kc-teal);
}

.roles__option:has(:focus-visible) {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}

.roles__option strong {
  font-family: var(--font-display);
  color: var(--color-text);
}

.roles__option small {
  font-size: var(--text-xs);
}

.roles__option--active {
  border-color: var(--kc-forest);
  background: var(--kc-mint);
  color: var(--kc-forest);
}

.roles__option--active strong {
  color: var(--kc-forest);
}

/* O ícone do perfil escolhido dá um pequeno salto */
.roles__option--active svg {
  animation: kc-pop 0.45s var(--ease-spring);
}

.terms label {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  font-size: var(--text-sm);
  cursor: pointer;
}

.terms input {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: var(--kc-forest);
}

.form-error {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgb(180 67 47 / 0.08);
  color: var(--color-danger);
  font-size: var(--text-sm);
}

.terms__error {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-danger);
  animation: kc-fade-down 0.25s var(--ease-out);
}
</style>
