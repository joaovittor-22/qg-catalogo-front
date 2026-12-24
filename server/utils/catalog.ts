import type { H3Event } from 'h3'
import type { components } from '../../shared/api/generated/schema'
import { upstreamFetch, upstreamResponse } from './upstream'

type Product = components['schemas']['ProdutoResponse']
type Group = components['schemas']['GrupoResponse']

/** Quantos produtos por vez: a tela pede mais no "Ver mais". */
export const PAGE_SIZE = 24
const MAX_SKIP = 100_000

export interface ProductFilter {
  search?: string
  categoryId?: number
  sectionId?: string
  /** Um tipo dentro da categoria ou seção, como "cervejas". */
  groupId?: string
}

/** No endereço, pede a categoria inteira em lista, sem separar por tipo. */
export const WHOLE_LIST = 'todos'

export interface ProductPage {
  products: Product[]
  total: number
  correctedSearch?: string
}

/** O que a tela pediu. Com texto na busca, ele vale na loja inteira. */
export function readProductFilter(query: Record<string, unknown>): ProductFilter {
  const search = typeof query.busca === 'string' ? query.busca.trim() : ''
  if (search) return { search }
  const groupId = typeof query.grupo === 'string' ? query.grupo.trim() : ''
  const group = groupId ? { groupId } : {}
  const categoryId = typeof query.categoriaId === 'string' ? Number(query.categoriaId) : Number.NaN
  if (Number.isSafeInteger(categoryId) && categoryId > 0) return { categoryId, ...group }
  const sectionId = typeof query.secao === 'string' ? query.secao.trim() : ''
  return sectionId ? { sectionId, ...group } : {}
}

export function readSkip(query: Record<string, unknown>): number {
  const skip = Number(query.pular)
  return Number.isInteger(skip) && skip > 0 ? Math.min(skip, MAX_SKIP) : 0
}

export function productSearchParams(filter: ProductFilter, skip = 0): URLSearchParams {
  const params = new URLSearchParams({ limite: String(PAGE_SIZE) })
  if (skip) params.set('pular', String(skip))
  if (filter.search) params.set('busca', filter.search)
  if (filter.categoryId) params.set('categoriaId', String(filter.categoryId))
  if (filter.sectionId) params.set('secao', filter.sectionId)
  if (filter.groupId && filter.groupId !== WHOLE_LIST) params.set('grupo', filter.groupId)
  return params
}

/** Os tipos da categoria ou seção aberta; vazio quando a lista cabe na tela ou é de um tipo só. */
export async function fetchGroups(
  event: H3Event,
  storePath: string,
  token: string,
  filter: ProductFilter,
): Promise<Group[]> {
  if (filter.search || !(filter.categoryId || filter.sectionId)) return []
  const params = new URLSearchParams(
    filter.categoryId
      ? { categoriaId: String(filter.categoryId) }
      : { secao: String(filter.sectionId) },
  )
  return upstreamFetch<Group[]>(event, `${storePath}/grupos?${params}`, token)
}

/** A API manda o texto codificado para URL, com "+" no lugar do espaço. */
export function decodeHeader(value: string | null): string | undefined {
  return value ? decodeURIComponent(value.replaceAll('+', ' ')) : undefined
}

export async function fetchProductPage(
  event: H3Event,
  storePath: string,
  token: string,
  filter: ProductFilter,
  skip = 0,
): Promise<ProductPage> {
  const response = await upstreamResponse<Product[]>(
    event,
    `${storePath}/produtos?${productSearchParams(filter, skip)}`,
    token,
  )
  const products = response._data ?? []
  return {
    products,
    total: Number(response.headers.get('x-total-produtos') ?? products.length),
    correctedSearch: decodeHeader(response.headers.get('x-busca-corrigida')),
  }
}
