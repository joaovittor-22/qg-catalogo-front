import type { CartDraft, CartLine } from '../types'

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

export function lineUnitTotal(line: Pick<CartLine, 'unitPrice' | 'additions'>): number {
  return line.unitPrice + line.additions.reduce((total, addition) => total + addition.price, 0)
}

export function lineTotal(line: CartLine): number {
  return lineUnitTotal(line) * line.quantity
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + lineTotal(line), 0)
}
