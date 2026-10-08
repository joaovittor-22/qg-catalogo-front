import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

export default defineEventHandler(async (event) => {
  const body = await readBody<components['schemas']['LoginRequest']>(event)
  const session = await upstreamFetch<components['schemas']['LoginResponse']>(
    event,
    '/api/auth/login',
    undefined,
    {
      method: 'POST',
      body,
    },
  )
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
