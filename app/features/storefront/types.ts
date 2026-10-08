import type { components } from '../../../shared/api/generated/schema'

export type Product = components['schemas']['ProdutoResponse']
export type Category = components['schemas']['CategoriaResponse']
export type PaymentMethod = components['schemas']['FormaPagamento']
export type Substitute = components['schemas']['SugestaoSubstitutoResponse']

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
  store: { empresa: StoreInfo; abertaAgora: boolean }
  categories: Category[]
  products: Product[]
  payments: PaymentMethod[]
  activeCategoryId?: number
}
