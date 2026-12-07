import type { User, UserRole } from '#shared/types'

/**
 * A conta com sessão iniciada. Os tokens ficam em cookies httpOnly, geridos pelo servidor do
 * Nuxt (server/utils/kamba-api.ts): aqui só existe a conta, carregada no SSR pelo plugin auth.
 */
export function useAuth() {
  const user = useState<User | null>('kc-user', () => null)
  const router = useRouter()

  const isLoggedIn = computed(() => !!user.value)
  const isVolunteer = computed(() => user.value?.role === 'voluntario')
  const isOrganization = computed(() => user.value?.role === 'organizacao')

  /** Lê a conta da sessão actual; sem sessão (ou com ela terminada), fica null. */
  async function fetchUser() {
    try {
      user.value = await useRequestFetch()<User>('/api/auth/me')
    } catch {
      user.value = null
    }
  }

  async function login(email: string, password: string) {
    const session = await $fetch<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    user.value = session.user
  }

  async function register(data: { name: string; email: string; password: string; role: UserRole }) {
    const session = await $fetch<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: { ...data, acceptTerms: true },
    })
    user.value = session.user
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    forget()
    await navigateTo('/')
  }

  /** A API respondeu 401: a sessão terminou. Pede para entrar outra vez e voltar aqui. */
  async function sessionExpired() {
    forget()
    await navigateTo({ path: '/entrar', query: { redirect: router.currentRoute.value.fullPath } })
  }

  function forget() {
    user.value = null
    // Os dados de outra conta não ficam em cache
    clearNuxtData()
  }

  return { user, isLoggedIn, isVolunteer, isOrganization, fetchUser, login, register, logout, sessionExpired }
}

/** Aceita apenas caminhos internos para evitar redireccionamentos abertos. */
export function safeRedirect(value: unknown, fallback = '/painel') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}
