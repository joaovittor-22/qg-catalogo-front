import { additionMark, type HistoryOrder } from '../../../shared/order-history'
import type { CartDraft, CartLine, MissingPreference } from '../cart/types'
import { cartTotal, draftOf } from '../cart/utils/cart'
import { shortList } from '../shopping-list/shopping-list'
import type { Product } from '../storefront/types'

/** O necessário para pôr o produto de novo no carrinho; nome e preço de hoje vêm da loja. */
export interface SavedLine {
  productId: number
  quantity: number
  /** Quanto valia cada unidade da quantidade; ausente na venda por unidade. */
  step?: number
  /** Marca de cada adicional (`additionMark`). */
  additions: string[]
  /** Os pedidos do histórico não trazem o nome, a observação nem a preferência. */
  name?: string
  note?: string
  missingPreference?: MissingPreference
}

/** Uma lista que a pessoa salvou no aparelho, ou um pedido do histórico dela (cookie). */
export interface SavedList {
  id: string
  name: string
  /** ISO 8601. */
  savedAt: string
  source: 'manual' | 'pedido'
  lines: SavedLine[]
}

export const MAX_SAVED_LISTS = 20
export const MAX_LIST_NAME = 40
/** Os limites da API: itens por consulta e produtos conhecidos por lista montada. */
export const MAX_LIST_LINES = 200
const MAX_KNOWN_PRODUCTS = 300

export type SaveResult = 'saved' | 'full' | 'failed'

/** Várias listas de uma vez, todas ou nenhuma. As primeiras ficam em cima. */
export function withLists(
  lists: SavedList[],
  added: Array<{ name: string; lines: SavedLine[] }>,
  now: Date,
): SavedList[] | undefined {
  return added.reduceRight<SavedList[] | undefined>(
    (all, { name, lines }, index) =>
      // Um instante para cada: o código da lista nasce dele.
      all && withLines(all, name, lines, new Date(now.getTime() + index)),
    lists,
  )
}

/** O que dizer quando a lista não foi salva. */
export function saveProblem(result: SaveResult): string | undefined {
  if (result === 'saved') return undefined
  return result === 'full'
    ? `Cabem até ${MAX_SAVED_LISTS} listas neste aparelho. Apague uma ou use o nome de outra para trocá-la.`
    : 'Não há espaço neste aparelho para salvar a lista.'
}

export function savedListsKey(storeSlug: string): string {
  return `listas:${storeSlug.trim().toLowerCase()}`
}

export function parseSavedLists(raw: string | null): SavedList[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isSavedList) : []
  } catch {
    return []
  }
}

function isSavedList(value: unknown): value is SavedList {
  if (!value || typeof value !== 'object') return false
  const list = value as Partial<SavedList>
  return (
    typeof list.id === 'string' &&
    typeof list.name === 'string' &&
    typeof list.savedAt === 'string' &&
    Array.isArray(list.lines) &&
    list.lines.every(
      (line) =>
        Number.isSafeInteger(line?.productId) &&
        typeof line.quantity === 'number' &&
        Array.isArray(line.additions),
    )
  )
}

function toLine(line: CartLine): SavedLine {
  return {
    productId: line.productId,
    quantity: line.quantity,
    step: line.measure?.step,
    additions: line.additions.map((addition) => additionMark(addition.name)),
    name: line.name,
    note: line.note || undefined,
    missingPreference: line.missingPreference,
  }
}

export function findByName(lists: SavedList[], name: string): SavedList | undefined {
  const wanted = name.trim().toLowerCase()
  return lists.find((list) => list.name.toLowerCase() === wanted)
}

/** Com o mesmo nome, troca a anterior. Devolve `undefined` quando não cabe mais nenhuma. */
export function withSavedList(
  lists: SavedList[],
  name: string,
  lines: CartLine[],
  now: Date,
): SavedList[] | undefined {
  return withLines(lists, name, lines.map(toLine), now)
}

/** O mesmo, com os produtos que vieram de uma planilha. */
export function withLines(
  lists: SavedList[],
  name: string,
  lines: SavedLine[],
  now: Date,
): SavedList[] | undefined {
  const same = findByName(lists, name)
  const others = lists.filter((list) => list !== same)
  if (others.length >= MAX_SAVED_LISTS) return undefined
  return [
    {
      id: same?.id ?? `lista-${now.getTime()}`,
      name: name.trim().slice(0, MAX_LIST_NAME),
      savedAt: now.toISOString(),
      source: 'manual',
      lines: lines.slice(0, MAX_LIST_LINES),
    },
    ...others,
  ]
}

/** O pedido do histórico como lista: mesma tela, mesma importação. */
export function orderAsList(order: HistoryOrder): SavedList {
  return {
    id: `pedido-${order.number}`,
    name: `Pedido ${order.number}`,
    savedAt: order.date,
    source: 'pedido',
    lines: order.items,
  }
}

/** Os produtos que a pessoa já comprou ou salvou, dos mais repetidos para os menos. */
export function knownProducts(lists: SavedList[]): number[] {
  const times = new Map<number, number>()
  for (const list of lists)
    for (const id of new Set(list.lines.map((line) => line.productId)))
      times.set(id, (times.get(id) ?? 0) + 1)
  return [...times.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_KNOWN_PRODUCTS)
    .map(([id]) => id)
}

export interface CurrentList {
  drafts: CartDraft[]
  /** O que não está mais à venda; no pedido do histórico, sem nome. */
  missing: SavedLine[]
  total: number
}

/** A lista salva com o preço, o nome e a medida de hoje: a loja pode ter mudado desde então. */
export function refreshList(list: SavedList, products: Product[]): CurrentList {
  const byId = new Map(products.map((product) => [product.id, product]))
  const drafts: CartDraft[] = []
  const missing: SavedLine[] = []
  for (const line of list.lines) {
    const product = byId.get(line.productId)
    if (!product) {
      missing.push(line)
      continue
    }
    const current = draftOf(product, line.quantity)
    // Mudou o jeito de vender (de unidade para quilo): a quantidade antiga contava outra coisa.
    const sameMeasure = line.step === current.measure?.step
    const additions = (product.adicionais ?? [])
      .filter((addition) => line.additions.includes(additionMark(addition.nome ?? '')))
      .map(({ id, nome, preco }) => ({ id, name: nome ?? '', price: preco ?? 0 }))
    // O substituto escolhido na época pode não existir mais: vira "similar", que a loja resolve.
    const preference =
      line.missingPreference === 'substituir' ? 'similar' : (line.missingPreference ?? 'reembolsar')
    drafts.push({
      ...current,
      quantity: sameMeasure ? line.quantity : 1,
      additions,
      note: line.note ?? '',
      missingPreference: product.soReembolso ? 'reembolsar' : preference,
    })
  }
  return {
    drafts,
    missing,
    total: cartTotal(drafts.map((draft, index) => ({ ...draft, lineId: String(index) }))),
  }
}

export function describeMissing(missing: SavedLine[]): string {
  const names = missing.flatMap((line) => line.name ?? [])
  if (names.length < missing.length)
    return missing.length === 1
      ? '1 produto não está mais à venda.'
      : `${missing.length} produtos não estão mais à venda.`
  return `Não ${names.length === 1 ? 'está' : 'estão'} mais à venda: ${shortList(names)}.`
}
