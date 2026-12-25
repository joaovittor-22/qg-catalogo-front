import type { CartDraft, CartLine } from '../types'
import type { Product } from '../../storefront/types'
import { measuredTotal, measureOf } from '../../products/utils/measure'
import { wholesaleOf } from '../../products/utils/wholesale'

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
    wholesale: wholesaleOf(product),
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

/** Quanto há de um produto, somando as linhas dele (com e sem adicional): é o que conta no atacado. */
export function productQuantity(
  lines: Array<Pick<CartLine, 'productId' | 'quantity'>>,
  productId?: number,
): number {
  return lines.reduce(
    (total, line) => total + (line.productId === productId ? line.quantity : 0),
    0,
  )
}

/** A mesma regra da API: chegou ao mínimo, o atacado vale para todas. */
export function priceFor(
  line: Pick<CartLine, 'unitPrice' | 'wholesale'>,
  ofProduct: number,
): number {
  return line.wholesale && ofProduct >= line.wholesale.minimum
    ? line.wholesale.price
    : line.unitPrice
}

/**
 * O adicional é cobrado a cada toque; o produto, pela quantidade no preço que vale para ela.
 * `ofProduct` é quanto há deste produto ao todo, quando ele está em mais de uma linha.
 */
export function lineTotal(
  line: Pick<CartLine, 'unitPrice' | 'wholesale' | 'quantity' | 'measure' | 'additions'>,
  ofProduct = line.quantity,
): number {
  const additions = line.additions.reduce((total, addition) => total + addition.price, 0)
  return (
    measuredTotal(priceFor(line, ofProduct), line.quantity, line.measure) +
    additions * line.quantity
  )
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce(
    (total, line) => total + lineTotal(line, productQuantity(lines, line.productId)),
    0,
  )
}
