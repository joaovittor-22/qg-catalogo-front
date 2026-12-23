import type { components } from '~~/shared/api/generated/schema'
import { authUpstream, openAdminSession } from '~~/server/utils/admin-session'

/** Login do atendente: empresa + usuário + senha, como o entregador no app. */
export default defineEventHandler(async (event) =>
  openAdminSession(
    event,
    await authUpstream<components['schemas']['LoginResponse']>(
      event,
      '/api/auth/atendente/login',
      await readBody(event),
      'Não foi possível entrar',
    ),
  ),
)
