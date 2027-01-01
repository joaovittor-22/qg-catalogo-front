import { businessMessage } from '~~/server/utils/upstream'
import { currentStoreSlug } from '~~/shared/moved-stores'
import type { H3Event } from 'h3'

/**
 * Chave de acesso do pedido. Ela chega pelo link (`?t=`) e fica guardada num
 * cookie httpOnly do aparelho que criou o pedido, para ele reabrir o resumo
 * sem precisar do link. O link continua valendo em qualquer outro aparelho.
 */
const COOKIE = 'pedidos_acesso'
const MAX_ORDERS = 8
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7
const TOKEN_PATTERN = /^[\w-]{16,64}$/
const NUMBER_PATTERN = /^[A-Za-z0-9]{4,20}$/

type AccessMap = Record<string, string>

function readAccess(event: H3Event): AccessMap {
  try {
    const parsed: unknown = JSON.parse(getCookie(event, COOKIE) ?? '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return Object.fromEntries(
      Object.entries(parsed)
        .filter(
          (entry): entry is [string, string] =>
            typeof entry[1] === 'string' && TOKEN_PATTERN.test(entry[1]),
        )
        .map(([key, token]) => {
          const [slug = '', orderNumber = ''] = key.split(':')
          return [accessKey(slug, orderNumber), token]
        }),
    )
  } catch {
    return {}
  }
}

function accessKey(slug: string, orderNumber: string): string {
  return `${currentStoreSlug(slug).toLowerCase()}:${orderNumber.toUpperCase()}`
}

export function orderNumberParam(event: H3Event): string {
  const orderNumber = getRouterParam(event, 'numero') ?? ''
  if (!NUMBER_PATTERN.test(orderNumber))
    throw createError({ statusCode: 404, statusMessage: 'Pedido não encontrado' })
  return orderNumber.toUpperCase()
}

export function rememberOrderAccess(
  event: H3Event,
  slug: string,
  orderNumber: string,
  token: string,
): void {
  if (!TOKEN_PATTERN.test(token)) return
  const key = accessKey(slug, orderNumber)
  const current = readAccess(event)
  if (current[key] === token) return
  // O mais recente por último; os mais antigos saem quando passa do limite.
  const entries = Object.entries(current).filter(([existing]) => existing !== key)
  entries.push([key, token])
  setCookie(event, COOKIE, JSON.stringify(Object.fromEntries(entries.slice(-MAX_ORDERS))), {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

/** Chave vinda do link ou, na falta dele, do cookie deste aparelho. */
export function resolveOrderToken(event: H3Event, slug: string, orderNumber: string): string {
  const fromLink = getQuery(event).t
  const token =
    typeof fromLink === 'string' && fromLink
      ? fromLink
      : readAccess(event)[accessKey(slug, orderNumber)]
  if (!token || !TOKEN_PATTERN.test(token))
    throw createError({ statusCode: 404, statusMessage: 'Pedido não encontrado' })
  return token
}

/** Repassa o status da API; a mensagem dela não é exposta ao navegador. */
export function orderUpstreamError(error: unknown): never {
  const status =
    error && typeof error === 'object' && 'statusCode' in error
      ? Number((error as { statusCode?: number }).statusCode)
      : undefined
  if (status === 404) throw createError({ statusCode: 404, statusMessage: 'Pedido não encontrado' })
  if (status === 409)
    throw createError({ statusCode: 409, statusMessage: 'Pedido já confirmado pela loja' })
  if (status === 400 || status === 422)
    // A regra de negócio (pedido mínimo da loja, fora da área, limite do plano) vai para o
    // cliente ler; validação de campo (400) fica genérica.
    throw createError({
      statusCode: 422,
      statusMessage: 'Não foi possível salvar o pedido',
      data:
        status === 422
          ? businessMessage(error as { statusCode?: number; data?: unknown })
          : undefined,
    })
  throw createError({ statusCode: 502, statusMessage: 'Serviço indisponível no momento' })
}
