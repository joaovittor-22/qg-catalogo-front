import { PURCHASE_DRAFT } from '~/features/purchasing/purchasing'
import type { components } from '~~/shared/api/generated/schema'

/** O que falta depois da senha certa. */
export type LoginStep = 'CODIGO' | 'INFORMAR_EMAIL' | 'SESSAO'
type User = Record<string, unknown>

export function useAuth() {
  const user = useState<User | null>('auth-user', () => null)
  const pending = ref(false)

  async function busy<T>(action: () => Promise<T>): Promise<T> {
    pending.value = true
    try {
      return await action()
    } finally {
      pending.value = false
    }
  }
  const post = <T>(url: string, body?: Record<string, unknown>) =>
    busy(() => $fetch<T>(url, { method: 'POST', body }))

  /** Senha do admin. A sessão só abre depois do código (`confirmCode`). */
  async function login(email: string, senha: string): Promise<LoginStep> {
    const answer = await post<{ step: LoginStep; user?: User }>('/api/auth/login', { email, senha })
    if (answer.user) user.value = answer.user
    return answer.step
  }

  async function confirmCode(codigo: string) {
    user.value = await post<User>('/api/auth/codigo', { codigo })
  }

  /** Primeiro acesso: diz qual e-mail recebe os códigos desta conta. */
  const setCodeEmail = (email: string) => post('/api/auth/codigo/email', { email })
  const resendCode = () => post('/api/auth/codigo/reenviar')

  /** Atendente: empresa (código ou endereço do cardápio), usuário e senha. */
  async function loginAtendente(empresa: string, usuario: string, senha: string) {
    user.value = await post<User>('/api/auth/atendente/login', { empresa, usuario, senha })
  }

  /** Cadastro do lojista: manda o código para o e-mail; a loja nasce em `confirmSignup`. */
  const signup = (body: components['schemas']['CadastroRequest']) =>
    post('/api/auth/cadastro', body)

  async function confirmSignup(codigo: string) {
    user.value = await post<User>('/api/auth/cadastro/confirmar', { codigo })
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    clearNuxtState(PURCHASE_DRAFT)
    await navigateTo('/login')
  }

  return {
    user,
    pending: readonly(pending),
    login,
    confirmCode,
    setCodeEmail,
    resendCode,
    loginAtendente,
    signup,
    confirmSignup,
    logout,
  }
}
