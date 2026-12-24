/**
 * Um pedido já feito, no formato curto que cabe num cookie: número, data e, de cada item, o código
 * do produto, a quantidade, a medida e os adicionais. Nada de nome, telefone, endereço ou preço.
 */
export interface HistoryItem {
  productId: number
  quantity: number
  /** Quanto valia cada unidade da quantidade, em g, ml ou cm; ausente na venda por unidade. */
  step?: number
  /** Marca de cada adicional (`additionMark`): o pedido só guarda o nome deles. */
  additions: string[]
}

export interface HistoryOrder {
  number: string
  /** ISO 8601. */
  date: string
  items: HistoryItem[]
}

const MAX_ITEMS = 200
const NUMBER_PATTERN = /^[A-Z0-9]{4,20}$/
const FIELD_PATTERN = /^[0-9a-z]{1,8}$/

/** Quatro letras bastam para separar os poucos adicionais de um mesmo produto. */
export function additionMark(name: string): string {
  let hash = 0
  for (const letter of name.trim().toLowerCase())
    hash = (hash * 31 + (letter.codePointAt(0) ?? 0)) % 36 ** 4
  return hash.toString(36)
}

/** Só letras, números, `.`, `-` e `!`: nada que o cookie precise escapar (e engordar). */
export function encodeOrder(order: HistoryOrder): string {
  const minutes = Math.floor(new Date(order.date).getTime() / 60_000)
  const items = order.items
    .slice(0, MAX_ITEMS)
    .map((item) =>
      [
        item.productId.toString(36),
        item.quantity.toString(36),
        (item.step ?? 0).toString(36),
        ...item.additions,
      ]
        .join('.')
        .replace(/\.0$/, ''),
    )
  return `${minutes.toString(36)}!${items.join('-')}`
}

/** O cookie está na mão de quem usa o navegador: qualquer coisa fora do formato é ignorada. */
export function decodeOrder(number: string, value: string): HistoryOrder | undefined {
  const [minutes = '', list = '', ...rest] = value.split('!')
  if (!NUMBER_PATTERN.test(number) || !FIELD_PATTERN.test(minutes) || rest.length) return undefined
  const date = new Date(parseInt(minutes, 36) * 60_000)
  if (Number.isNaN(date.getTime())) return undefined
  const items: HistoryItem[] = []
  for (const text of list.split('-')) {
    const fields = text.split('.')
    if (!fields.every((field) => FIELD_PATTERN.test(field))) return undefined
    const [productId = 0, quantity = 0, step = 0] = fields
      .slice(0, 3)
      .map((field) => parseInt(field, 36))
    if (!productId || !quantity || quantity > 999) return undefined
    items.push({ productId, quantity, step: step || undefined, additions: fields.slice(3) })
  }
  return items.length <= MAX_ITEMS ? { number, date: date.toISOString(), items } : undefined
}
