import type { components } from '~~/shared/api/generated/schema'
import { FetchError } from 'ofetch'
import { createPublicSession, resolveStoreSlug, upstreamFetch } from '~~/server/utils/upstream'

type Category = components['schemas']['CategoriaResponse']
type Product = components['schemas']['ProdutoResponse']
type Payment = components['schemas']['FormaPagamento']

export interface StorePayload {
  empresa: {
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
  abertaAgora: boolean
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const upstreamSlug = resolveStoreSlug(event, slug)
  let token: string
  try {
    token = await createPublicSession(event, upstreamSlug)
  } catch (error) {
    // Loja desativada pela plataforma: a tela diz que está indisponível, não que não existe.
    const codigo =
      error instanceof FetchError
        ? (error.data as { codigo?: unknown } | undefined)?.codigo
        : undefined
    if (codigo === 'LOJA_INDISPONIVEL')
      throw createError({ statusCode: 404, statusMessage: 'Loja indisponível', data: { codigo } })
    throw error
  }
  const prefix = `/api/public/${encodeURIComponent(upstreamSlug)}`
  const [store, categories, payments] = await Promise.all([
    upstreamFetch<StorePayload>(event, `${prefix}/loja`, token),
    upstreamFetch<Category[]>(event, `${prefix}/categorias`, token),
    upstreamFetch<Payment[]>(event, `${prefix}/formas-pagamento`, token),
  ])
  const query = getQuery(event)
  const requestedCategory =
    typeof query.categoriaId === 'string' ? Number(query.categoriaId) : undefined
  const showingAll = query.todas === 'true'
  const categoryId = showingAll
    ? undefined
    : Number.isFinite(requestedCategory)
      ? requestedCategory
      : categories[0]?.id
  const search = typeof query.busca === 'string' ? query.busca.trim() : ''
  const productQuery = new URLSearchParams()
  if (search) productQuery.set('busca', search)
  else if (!showingAll && categoryId !== undefined)
    productQuery.set('categoriaId', String(categoryId))
  const products = await upstreamFetch<Product[]>(
    event,
    `${prefix}/produtos?${productQuery}`,
    token,
  )
  return {
    store,
    categories,
    products,
    payments,
    activeCategoryId: search || showingAll ? undefined : categoryId,
  }
})
