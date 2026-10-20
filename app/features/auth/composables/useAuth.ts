import type { components } from '~~/shared/api/generated/schema'

export function useAuth() {
  const user = useState<Record<string, unknown> | null>('auth-user', () => null)
  const pending = ref(false)

  async function login(email: string, senha: string) {
    pending.value = true
    try {
      const endpoint: string = '/api/auth/login'
      user.value = await $fetch<Record<string, unknown>>(endpoint, {
        method: 'POST',
        body: { email, senha },
      })
    } finally {
      pending.value = false
    }
  }

  /** Atendente: empresa (código ou endereço do cardápio), usuário e senha. */
  async function loginAtendente(empresa: string, usuario: string, senha: string) {
    pending.value = true
    try {
      user.value = await $fetch<Record<string, unknown>>('/api/auth/atendente/login', {
        method: 'POST',
        body: { empresa, usuario, senha },
      })
    } finally {
      pending.value = false
    }
  }

  /** Cadastro do lojista: cria a loja e já abre a sessão, como o login. */
  async function signup(body: components['schemas']['CadastroRequest']) {
    pending.value = true
    try {
      user.value = await $fetch<Record<string, unknown>>('/api/auth/cadastro', {
        method: 'POST',
        body,
      })
    } finally {
      pending.value = false
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return { user, pending: readonly(pending), login, loginAtendente, signup, logout }
}
