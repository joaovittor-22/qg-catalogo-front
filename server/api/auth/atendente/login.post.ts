import { FetchError } from 'ofetch'
import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

/** Login do atendente: empresa + usuário + senha, como o entregador no app. */
export default defineEventHandler(async (event) => {
  const body = await readBody<components['schemas']['LoginAtendenteRequest']>(event)
  let session: components['schemas']['LoginResponse']
  try {
    session = await upstreamFetch<components['schemas']['LoginResponse']>(
      event,
      '/api/auth/atendente/login',
      undefined,
      { method: 'POST', body },
    )
  } catch (error) {
    if (error instanceof FetchError) {
      const status = error.statusCode ?? 502
      const message = (error.data as { message?: unknown } | undefined)?.message
      throw createError({
        statusCode: status,
        statusMessage: 'Não foi possível entrar',
        data: status === 429 && typeof message === 'string' ? { message } : undefined,
      })
    }
    throw error
  }
  if (!session.token)
    throw createError({ statusCode: 502, statusMessage: 'Resposta de login inválida' })
  setCookie(event, 'admin_session', session.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: session.expiraEmMs ? Math.floor(session.expiraEmMs / 1000) : undefined,
  })
  const { token: _token, ...user } = session
  return user
})
