import type { components } from '../../../../shared/api/generated/schema'
import { isFractional, measuredTotal, measureOf } from '../../products/utils/measure'

export type ReviewItem = components['schemas']['ItemParaConferir']
export type ReviewStatus = 'encontrado' | 'substituto' | 'similar' | 'nao_encontrado'
export interface Mark {
  status?: ReviewStatus
  price?: number
}
export type Marks = Record<number, Mark>

const STATUSES: ReviewStatus[] = ['encontrado', 'substituto', 'similar', 'nao_encontrado']

export const isFound = (mark?: Mark) =>
  mark?.status !== undefined && mark.status !== 'nao_encontrado'

/**
 * O produto que vai para o cliente, para guardar o preço dele. Do similar não se sabe qual foi; e o
 * substituto de um item por peso tem o preço na medida do item, que pode não ser a dele.
 */
export function foundProductId(item: ReviewItem, mark?: Mark): number | undefined {
  if (mark?.status === 'encontrado') return item.produtoId
  return mark?.status === 'substituto' && !isFractional(measureOf(item))
    ? item.substitutoProdutoId
    : undefined
}

export function reviewTotal(items: ReviewItem[], marks: Marks) {
  const found = items.filter((item) => isFound(marks[item.id ?? 0]))
  const priced = found.filter((item) => marks[item.id ?? 0]?.price)
  const cents = priced.reduce(
    (sum, item) =>
      sum +
      Math.round(
        measuredTotal(marks[item.id ?? 0]?.price ?? 0, item.qtd ?? 1, measureOf(item)) * 100,
      ),
    0,
  )
  return { total: cents / 100, priced: priced.length, complete: priced.length === found.length }
}

/** Conferência em andamento, para não perder as marcações ao sair e voltar. Só neste aparelho. */
const DRAFT_MAX_AGE_MS = 24 * 60 * 60 * 1000
const storageKey = (slug: string) => `conferencias:${slug.trim().toLowerCase()}`

type Drafts = Record<string, { savedAt: number; marks: Marks }>

function readDrafts(slug: string): Drafts {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(slug)) ?? '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return Object.fromEntries(
      Object.entries(parsed as Drafts).filter(
        ([, draft]) => draft?.marks && Date.now() - draft.savedAt < DRAFT_MAX_AGE_MS,
      ),
    )
  } catch {
    return {}
  }
}

export function saveReviewDraft(slug: string, orderNumber: string, marks: Marks): void {
  try {
    const drafts = { ...readDrafts(slug), [orderNumber]: { savedAt: Date.now(), marks } }
    localStorage.setItem(storageKey(slug), JSON.stringify(drafts))
  } catch {
    // armazenamento cheio ou bloqueado: a conferência segue sem rascunho
  }
}

/** Só as marcações que ainda valem para os itens atuais: o cliente pode ter mudado o pedido. */
export function readReviewDraft(slug: string, orderNumber: string, items: ReviewItem[]): Marks {
  const saved = readDrafts(slug)[orderNumber]?.marks ?? {}
  const marks: Marks = {}
  for (const item of items) {
    const mark = item.id === undefined ? undefined : saved[item.id]
    if (!mark?.status || !STATUSES.includes(mark.status)) continue
    if (mark.status === 'substituto' && !item.substitutoNome) continue
    if (mark.status === 'similar' && item.preferenciaFalta !== 'similar') continue
    marks[item.id as number] = {
      status: mark.status,
      price: typeof mark.price === 'number' && mark.price > 0 ? mark.price : undefined,
    }
  }
  return marks
}
