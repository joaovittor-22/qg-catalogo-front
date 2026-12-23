import type { H3Event } from 'h3'
import { FetchError } from 'ofetch'
import type { components } from '~~/shared/api/generated/schema'
import { upstreamFetch } from '~~/server/utils/upstream'

type Session = components['schemas']['LoginResponse']

/**
 * Identifica a entrada (ou o cadastro) que espera o código do e-mail. Fica num cookie que o
 * JavaScript da página não lê: sem ele o código não serve, então quem só vê o código não entra.
 */
const CHALLENGE_COOKIE = 'login_desafio'
const CHALLENGE_PATH = '/api/auth'

/** Chama uma rota de entrada da API e repassa só as mensagens escritas para a pessoa ler. */
export async function authUpstream<T>(
  event: H3Event,
  path: string,
  body: unknown,
  failure: string,
): Promise<T> {
  try {
    return await upstreamFetch<T>(event, path, undefined, {
      method: 'POST',
      body: body as Record<string, unknown>,
    })
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    const status = error.statusCode ?? 502
    const message = (error.data as { message?: unknown } | undefined)?.message
    throw createError({
      statusCode: status,
      statusMessage: failure,
      data:
        [409, 422, 429, 503].includes(status) && typeof message === 'string'
          ? { message }
          : undefined,
    })
  }
}

/** Abre a sessão do painel e devolve os dados da pessoa, sem o token. */
export function openAdminSession(event: H3Event, session: Session | undefined) {
  if (!session?.token)
    throw createError({ statusCode: 502, statusMessage: 'Resposta de login inválida' })
  setCookie(event, 'admin_session', session.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: session.expiraEmMs ? Math.floor(session.expiraEmMs / 1000) : undefined,
  })
  deleteCookie(event, CHALLENGE_COOKIE, { path: CHALLENGE_PATH })
  const { token: _token, ...user } = session
  return user
}

export function saveChallenge(event: H3Event, challenge: string | undefined, validityMs?: number) {
  if (!challenge)
    throw createError({ statusCode: 502, statusMessage: 'Resposta de login inválida' })
  setCookie(event, CHALLENGE_COOKIE, challenge, {
    httpOnly: true,
    sameSite: 'strict',
    secure: !import.meta.dev,
    path: CHALLENGE_PATH,
    maxAge: Math.floor((validityMs ?? 900_000) / 1000),
  })
}

export function requireChallenge(event: H3Event): string {
  const challenge = getCookie(event, CHALLENGE_COOKIE)
  if (!challenge)
    throw createError({
      statusCode: 422,
      statusMessage: 'Entrada vencida',
      data: { message: 'O tempo para informar o código acabou. Comece de novo.' },
    })
  return challenge
}
