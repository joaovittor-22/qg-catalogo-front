import type { CartDraft, CartLine } from '../types'
import type { Product } from '../../storefront/types'
import { measuredTotal, measureOf } from '../../products/utils/measure'

export function cartStorageKey(storeSlug: string): string {
  return `cart:${storeSlug.trim().toLowerCase()}`
}

/** O produto direto no carrinho, sem passar pela tela dele. */
export function draftOf(product: Product, quantity = 1): CartDraft {
  return {
    productId: product.id ?? 0,
    name: product.nome ?? 'Produto',
    imageUrl: product.fotoUrl,
    unitPrice: product.precoEfetivo ?? product.preco ?? 0,
    measure: measureOf(product),
    quantity,
    additions: [],
    note: '',
    missingPreference: 'reembolsar',
    refundOnly: product.soReembolso,
  }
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
