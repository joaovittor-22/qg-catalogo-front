import type { StoreCoupon, StoreInfo, StoreType } from '~/features/storefront/types'
import { publicFetch } from '~~/server/utils/upstream'

/** Tipo, nome, logo, cupons e pedido mínimo, para as páginas que não carregam o cardápio (produto e sacola). */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Loja inválida' })
  const { tipo, cupons, empresa } = await publicFetch<{
    tipo?: StoreType
    cupons?: StoreCoupon[]
    empresa?: StoreInfo
  }>(event, slug, '/loja')
  return {
    tipo,
    name: empresa?.nomeFantasia,
    logoUrl: empresa?.logoUrl,
    coupons: cupons ?? [],
    minimum: empresa?.pedidoMinimo ?? 0,
  }
})
