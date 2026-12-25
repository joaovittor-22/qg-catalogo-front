import { formatAmount, isFractional, type Measure } from './measure'

/** Preço de atacado: vale para todas as unidades do produto quando a sacola chega ao mínimo. */
export interface Wholesale {
  price: number
  /** Contado como a quantidade da sacola: no peso, cada uma vale `measure.step`. */
  minimum: number
}

/** A API só manda atacado em loja que vende. */
export function wholesaleOf(product: {
  precoAtacado?: number
  atacadoMinimo?: number
}): Wholesale | undefined {
  return product.precoAtacado && product.atacadoMinimo
    ? { price: product.precoAtacado, minimum: product.atacadoMinimo }
    : undefined
}

/** "a partir da 3ª un." ou "a partir de 1,5 kg". */
export function wholesaleFrom(minimum: number, measure?: Measure): string {
  return isFractional(measure)
    ? `a partir de ${formatAmount(minimum, measure)}`
    : `a partir da ${minimum}ª un.`
}

/** O que falta para o atacado: "mais 2 un." ou "mais 500 g"; vazio quando já chegou. */
export function wholesaleMissing(minimum: number, quantity: number, measure?: Measure): string {
  const missing = minimum - quantity
  if (missing <= 0) return ''
  return isFractional(measure) ? `mais ${formatAmount(missing, measure)}` : `mais ${missing} un.`
}
