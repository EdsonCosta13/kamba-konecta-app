import type { User, UserRole } from '#shared/types'

/**
 * Autenticação de demonstração (sem backend).
 * Guarda o utilizador num cookie para funcionar com SSR.
 * TODO: substituir por autenticação real (ex.: nuxt-auth-utils + API).
 */
export function useAuth() {
  const user = useCookie<User | null>('kc_user', {
    default: () => null,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
  })

  const isLoggedIn = computed(() => !!user.value)

  async function login(email: string, _password: string) {
    const name = email.split('@')[0] || 'Voluntário'
    user.value = {
      id: newId(),
      name: name.charAt(0).toUpperCase() + name.slice(1),
      email,
      role: 'voluntario',
    }
  }

  async function register(data: { name: string; email: string; password: string; role: UserRole }) {
    user.value = { id: newId(), name: data.name, email: data.email, role: data.role }
  }

  async function logout() {
    user.value = null
    await navigateTo('/')
  }

  return { user, isLoggedIn, login, register, logout }
}

/** Aceita apenas caminhos internos para evitar redireccionamentos abertos. */
export function safeRedirect(value: unknown, fallback = '/painel') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}

// crypto.randomUUID só existe em contextos seguros (HTTPS/localhost);
// este id basta para a demonstração em qualquer rede.
function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
