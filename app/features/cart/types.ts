import type { Measure } from '../products/utils/measure'
import type { Wholesale } from '../products/utils/wholesale'

export interface CartAddition {
  id?: number
  name: string
  price: number
}

/** Item em falta: um produto certo, um parecido de qualquer marca ou reembolso. */
export type MissingPreference = 'substituir' | 'similar' | 'reembolsar'

export interface CartLine {
  lineId: string
  productId: number
  name: string
  imageUrl?: string
  /** Preço cadastrado: de cada, ou do kg, de 100 g, do litro, do metro. */
  unitPrice: number
  /** Ausente em sacola antiga, em produto sem atacado e em loja que não vende. */
  wholesale?: Wholesale
  /** Ausente em sacola antiga e na venda por unidade. */
  measure?: Measure
  /** Quantas vezes o "+" foi tocado: no peso, cada uma vale `measure.step`. */
  quantity: number
  additions: CartAddition[]
  note: string
  missingPreference: MissingPreference
  substituteProductId?: number
  substituteName?: string
  /** A loja não troca este item: se faltar, só há reembolso. */
  refundOnly?: boolean
}

export type CartDraft = Omit<CartLine, 'lineId'>

/** Uma lista inteira chegando: soma ao que já está na sacola ou toma o lugar. */
export type JoinMode = 'adicionar' | 'substituir'
