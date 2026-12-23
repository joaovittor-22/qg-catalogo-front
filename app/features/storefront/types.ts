import type { components } from '../../../shared/api/generated/schema'

export type Product = components['schemas']['ProdutoResponse']
export type Category = components['schemas']['CategoriaResponse']
export type PaymentMethod = components['schemas']['FormaPagamento']
export type Substitute = components['schemas']['SugestaoSubstitutoResponse']

/** PUBLICA só ajuda no pedido a uma loja de terceiros; PRIVADA vende e recebe o pedido. */
export type StoreType = NonNullable<components['schemas']['TenantResponse']['tipo']>

export interface StoreInfo {
  id?: number
  nomeFantasia?: string
  logoUrl?: string
  descricao?: string
  whatsapp?: string
  pedidoMinimo?: number
  aceitaRetirada?: boolean
  lojaAberta?: boolean
  tempoEstimadoMin?: number
  tempoEstimadoMax?: number
}

export interface CatalogPayload {
  /** Fechada, `proximaAbertura` diz quando abre de novo (no fuso da loja). */
  store: { empresa: StoreInfo; tipo?: StoreType; abertaAgora: boolean; proximaAbertura?: string }
  categories: Category[]
  products: Product[]
  payments: PaymentMethod[]
  activeCategoryId?: number
}
