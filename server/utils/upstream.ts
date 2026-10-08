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

export function upstreamFetch<T>(
  event: H3Event,
  path: string,
  token?: string,
  options: Record<string, unknown> = {},
): Promise<T> {
  return ofetch<T>(path, {
    baseURL: apiBase(event),
    ...options,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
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
