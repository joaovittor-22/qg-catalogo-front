import type { H3Event } from 'h3'
import { FetchError } from 'ofetch'
import { orderNumberParam } from './order-access'
import { businessMessage, publicFetch } from './upstream'

const TOKEN_PATTERN = /^[\w-]{16,64}$/

/** Uma ação sobre o pedido aberta por link, sem login. */
interface OrderLink {
  /** Parâmetro do endereço que traz a chave. */
  param: string
  header: string
  /** Caminho na API, depois do número do pedido. */
  path: string
  invalid: string
}

/**
 * A chave vem no link da mensagem e só serve para uma ação. Não vai para cookie: cada link abre um
 * pedido.
 */
async function linkFetch<T>(event: H3Event, link: OrderLink, body?: unknown): Promise<T> {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const orderNumber = orderNumberParam(event)
  const token = getQuery(event)[link.param]
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token))
    throw createError({ statusCode: 404, statusMessage: 'Pedido não encontrado' })
  setHeader(event, 'cache-control', 'private, no-store')
  try {
    return await publicFetch<T>(
      event,
      slug,
      `/pedidos/${encodeURIComponent(orderNumber)}/${link.path}`,
      {
        headers: { [link.header]: token },
        ...(body === undefined ? {} : { method: 'POST', body }),
      },
    )
  } catch (error) {
    const status = error instanceof FetchError ? error.statusCode : undefined
    if (status === 404)
      throw createError({ statusCode: 404, statusMessage: 'Pedido não encontrado' })
    if (error instanceof FetchError && (status === 409 || status === 422 || status === 429))
      throw createError({
        statusCode: status,
        statusMessage: 'Não foi possível concluir',
        data: businessMessage(error),
      })
    if (status === 400) throw createError({ statusCode: 422, statusMessage: link.invalid })
    throw createError({ statusCode: 502, statusMessage: 'Serviço indisponível no momento' })
  }
}

/** Conferência por quem recebeu a lista (`?c=`). */
export function reviewFetch<T>(event: H3Event, body?: unknown): Promise<T> {
  return linkFetch<T>(
    event,
    {
      param: 'c',
      header: 'X-Conferencia-Token',
      path: 'conferencia',
      invalid: 'Confira os preços informados',
    },
    body,
  )
}

/** Avaliação da compra, por quem comprou (`?a=`). */
export function ratingFetch<T>(event: H3Event, body?: unknown): Promise<T> {
  return linkFetch<T>(
    event,
    {
      param: 'a',
      header: 'X-Avaliacao-Token',
      path: 'avaliacao',
      invalid: 'Escolha de 1 a 5 estrelas e revise o comentário',
    },
    body,
  )
}
