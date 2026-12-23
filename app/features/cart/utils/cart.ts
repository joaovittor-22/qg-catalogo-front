import type { CartDraft, CartLine } from '../types'
import { measuredTotal } from '../../products/utils/measure'

export function cartStorageKey(storeSlug: string): string {
  return `cart:${storeSlug.trim().toLowerCase()}`
}

export function createLineId(item: CartDraft): string {
  const additions = [...item.additions]
    .sort((a, b) => (a.id ?? a.name).toString().localeCompare((b.id ?? b.name).toString()))
    .map((addition) => addition.id ?? addition.name)
    .join(',')
  return `${item.productId}:${additions}:${item.note.trim().toLowerCase()}`
}

/** O adicional é cobrado a cada toque; o produto, pela quantidade no preço cadastrado. */
export function lineTotal(
  line: Pick<CartLine, 'unitPrice' | 'quantity' | 'measure' | 'additions'>,
): number {
  const additions = line.additions.reduce((total, addition) => total + addition.price, 0)
  return measuredTotal(line.unitPrice, line.quantity, line.measure) + additions * line.quantity
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + lineTotal(line), 0)
}
