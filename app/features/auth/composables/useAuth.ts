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

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  return { user, pending: readonly(pending), login, logout }
}
