import type { H3Event } from 'h3'
import { ofetch } from 'ofetch'
import type { components } from '../../shared/api/generated/schema'

type Session = components['schemas']['SessaoResponse']

function apiBase(event: H3Event): string {
  const baseURL = useRuntimeConfig(event).apiBase
  if (!baseURL) throw createError({ statusCode: 500, statusMessage: 'API não configurada' })
  return baseURL
}

export function resolveStoreSlug(event: H3Event, routeSlug: string): string {
  if (!/^[\w-]{1,100}$/.test(routeSlug))
    throw createError({ statusCode: 404, statusMessage: 'Loja não encontrada' })
  const config = useRuntimeConfig(event)
  return config.storefrontAlias === routeSlug && config.storefrontTenant
    ? config.storefrontTenant
    : routeSlug
}

export async function createPublicSession(event: H3Event, slug: string): Promise<string> {
  const session = await ofetch<Session>(`/api/public/${encodeURIComponent(slug)}/sessao`, {
    baseURL: apiBase(event),
    method: 'POST',
  })
  if (!session.token)
    throw createError({ statusCode: 502, statusMessage: 'Sessão pública inválida' })
  return session.token
}

/**
 * De onde a pessoa está chamando. A API só veria este servidor; com estes cabeçalhos ela
 * grava o rastro (footprint) com o IP, o aparelho e o idioma de quem fez a operação, e conta as
 * tentativas por IP. O IP é o que o nginx viu (X-Real-IP, que ele sempre sobrescreve): o começo do
 * X-Forwarded-For é escrito por quem chama e serviria para escapar dos limites.
 */
export function clientOrigin(event: H3Event): Record<string, string> {
  const headers: Record<string, string> = {}
  const ip = getHeader(event, 'x-real-ip') || getRequestIP(event)
  if (ip) headers['X-Cliente-Ip'] = ip
  const userAgent = getHeader(event, 'user-agent')
  if (userAgent) headers['User-Agent'] = userAgent
  const language = getHeader(event, 'accept-language')
  if (language) headers['Accept-Language'] = language
  // O estado que a pessoa escolheu na loja pública; a API confere a sigla e, sem ela, usa o IP.
  const state = getCookie(event, 'estado')
  if (state && /^[A-Z]{2}$/.test(state)) headers['X-Estado'] = state
  return headers
}

export async function upstreamFetch<T>(
  event: H3Event,
  path: string,
  token?: string,
  options: Record<string, unknown> = {},
): Promise<T> {
  return (await upstreamResponse<T>(event, path, token, options))._data as T
}

/** Como o `upstreamFetch`, com os cabeçalhos da resposta. */
export function upstreamResponse<T>(
  event: H3Event,
  path: string,
  token?: string,
  options: Record<string, unknown> = {},
) {
  const extraHeaders = (options.headers ?? {}) as Record<string, string>
  return ofetch.raw<T>(path, {
    baseURL: apiBase(event),
    ...options,
    headers: {
      ...clientOrigin(event),
      ...extraHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}

export async function publicFetch<T>(
  event: H3Event,
  slug: string,
  path: string,
  options: Record<string, unknown> = {},
): Promise<T> {
  const upstreamSlug = resolveStoreSlug(event, slug)
  const token = await createPublicSession(event, upstreamSlug)
  return upstreamFetch<T>(
    event,
    `/api/public/${encodeURIComponent(upstreamSlug)}${path}`,
    token,
    options,
  )
}

export function adminToken(event: H3Event): string {
  const token = getCookie(event, 'admin_session')
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Sessão necessária' })
  return token
}

/**
 * A mensagem de regra de negócio da API (409, 422, 429, 503), escrita para o
 * usuário ler: "Cartão vencido", "Já existe um plano com esse nome". Os demais
 * erros seguem genéricos, sem expor detalhe interno.
 */
export function businessMessage(error: { statusCode?: number; data?: unknown }) {
  if (![409, 422, 429, 503].includes(error.statusCode ?? 0)) return undefined
  const data = error.data as { message?: unknown; codigo?: unknown } | undefined
  const message = data?.message
  if (typeof message !== 'string' || !message) return undefined
  // O código deixa a tela tratar o caso (ex.: LIMITE_DO_PLANO) sem comparar o texto.
  return typeof data?.codigo === 'string' ? { message, codigo: data.codigo } : { message }
}
