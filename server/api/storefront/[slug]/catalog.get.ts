import type { components } from '~~/shared/api/generated/schema'
import { FetchError } from 'ofetch'
import { fetchGroups, fetchProductPage, readProductFilter } from '~~/server/utils/catalog'
import { createPublicSession, resolveStoreSlug, upstreamFetch } from '~~/server/utils/upstream'

type Category = components['schemas']['CategoriaResponse']
type Showcase = components['schemas']['VitrineResponse']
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
  tipo?: components['schemas']['TenantResponse']['tipo']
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
  const filter = readProductFilter(getQuery(event))
  // Sem busca, categoria nem seção, é a página inicial.
  const home = !filter.search && !filter.categoryId && !filter.sectionId
  const [store, categories, payments, showcase, allGroups] = await Promise.all([
    upstreamFetch<StorePayload>(event, `${prefix}/loja`, token),
    upstreamFetch<Category[]>(event, `${prefix}/categorias`, token),
    upstreamFetch<Payment[]>(event, `${prefix}/formas-pagamento`, token),
    home || filter.sectionId
      ? upstreamFetch<Showcase>(event, `${prefix}/vitrine`, token)
      : undefined,
    fetchGroups(event, prefix, token, filter),
  ])
  const sections = home ? (showcase?.secoes ?? []) : []
  // Categoria aberta vem separada por tipo; a lista inteira só na busca ou no "Ver todos".
  const groups = filter.groupId ? [] : allGroups
  // Loja pequena não tem seções: a página inicial é a lista.
  const page =
    sections.length || groups.length
      ? { products: [], total: 0 }
      : await fetchProductPage(event, prefix, token, filter)
  return {
    store,
    categories,
    payments,
    sections,
    groups,
    groupTitle: allGroups.find((group) => group.id === filter.groupId)?.titulo,
    buildsList: home && !!showcase?.montaLista,
    showsState: home && store.tipo === 'PUBLICA',
    state: showcase?.estado,
    banners: home ? (showcase?.carrossel ?? []) : [],
    ...page,
    search: filter.search,
    sectionTitle: showcase?.secoes?.find((section) => section.id === filter.sectionId)?.titulo,
  }
})
