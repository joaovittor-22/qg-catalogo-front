/**
 * Preços informados hoje, por produto, guardados num cookie deste aparelho. O texto é compacto
 * (`12-2790.13-450`, produto e centavos) para caber em 4 KB; os mais recentes vêm primeiro.
 */
const MAX_PRICES = 150

export type PriceMemory = Map<number, number>

export function parsePrices(text: unknown): PriceMemory {
  const prices: PriceMemory = new Map()
  if (typeof text !== 'string') return prices
  for (const entry of text.split('.')) {
    const match = /^(\d{1,12})-(\d{1,8})$/.exec(entry)
    if (match && Number(match[2]) > 0) prices.set(Number(match[1]), Number(match[2]) / 100)
  }
  return prices
}

export function addPrices(text: unknown, news: Array<{ productId: number; price: number }>) {
  const merged = new Map(news.map((item) => [item.productId, item.price]))
  for (const [productId, price] of parsePrices(text))
    if (!merged.has(productId)) merged.set(productId, price)
  return [...merged]
    .slice(0, MAX_PRICES)
    .map(([productId, price]) => `${productId}-${Math.round(price * 100)}`)
    .join('.')
}

/** Preço muda de um dia para o outro: a sugestão vale até a meia-noite. */
export function endOfDay(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
}
