import type { components } from '~~/shared/api/generated/schema'
import { additionMark, decodeOrder, encodeOrder, type HistoryOrder } from '~~/shared/order-history'
import type { H3Event } from 'h3'

/**
 * Histórico de quem compra sem login: um cookie httpOnly por pedido, que só vai às rotas da
 * própria loja. É separado da chave de acesso (`order-access`), que vence com o link do pedido.
 */
const PREFIX = 'historico_'
const MAX_ORDERS = 10
/** Soma dos cookies de uma loja; o servidor web recusa cabeçalho acima de 8 KB. */
const MAX_BYTES = 4000
/** O navegador descarta cookie acima de 4 KB. */
const MAX_COOKIE_BYTES = 3500
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180

function options(slug: string) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: `/api/storefront/${encodeURIComponent(slug)}`,
  } as const
}

/** Do mais novo para o mais antigo. */
export function readOrderHistory(event: H3Event): HistoryOrder[] {
  return Object.entries(parseCookies(event))
    .filter(([name]) => name.startsWith(PREFIX))
    .flatMap(([name, value]) => decodeOrder(name.slice(PREFIX.length), value) ?? [])
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function forgetOrder(event: H3Event, slug: string, orderNumber: string): void {
  deleteCookie(event, PREFIX + orderNumber, options(slug))
}

/** Loja que mudou de endereço: passa os pedidos do cookie do antigo para o do atual. */
export function moveOrderHistory(event: H3Event, from: string, to: string): void {
  for (const order of readOrderHistory(event)) {
    const name = PREFIX + order.number
    setCookie(event, name, encodeOrder(order), { ...options(to), maxAge: MAX_AGE_SECONDS })
    forgetOrder(event, from, order.number)
  }
}

/** Guarda o pedido (ou a edição dele) e tira os mais antigos que passam do limite. */
export function rememberOrder(
  event: H3Event,
  slug: string,
  order: components['schemas']['PedidoResponse'],
): void {
  const number = order.numero?.toUpperCase()
  const items = (order.itens ?? []).flatMap((item) =>
    item.produtoId && item.qtd
      ? {
          productId: item.produtoId,
          quantity: item.qtd,
          step: item.passo ?? undefined,
          additions: (item.adicionais ?? []).map((addition) => additionMark(addition.nome)),
        }
      : [],
  )
  if (!number || !items.length) return
  const value = encodeOrder({ number, date: order.createdAt ?? new Date().toISOString(), items })
  // Grande demais ou fora do formato: o pedido vale do mesmo jeito, só não entra no histórico.
  if (value.length > MAX_COOKIE_BYTES || !decodeOrder(number, value)) return
  setCookie(event, PREFIX + number, value, { ...options(slug), maxAge: MAX_AGE_SECONDS })

  let bytes = value.length
  readOrderHistory(event)
    .filter((old) => old.number !== number)
    .forEach((old, index) => {
      bytes += encodeOrder(old).length + PREFIX.length + old.number.length
      if (index + 1 >= MAX_ORDERS || bytes > MAX_BYTES) forgetOrder(event, slug, old.number)
    })
}
