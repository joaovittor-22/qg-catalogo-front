import type { components } from '~~/shared/api/generated/schema'
import { siteOrigin, sitemapXml } from '~~/server/utils/indexing'
import { upstreamFetch } from '~~/server/utils/upstream'

/** A página inicial e as lojas públicas, com a lista inteligente de cada uma. Produto não entra, e loja privada divulga o próprio link. */
export default defineEventHandler(async (event) => {
  const stores = await upstreamFetch<components['schemas']['LojaPublicaResponse'][]>(
    event,
    '/api/lojas-publicas',
  )
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const { siteUrl } = useRuntimeConfig(event).public
  return sitemapXml(
    siteOrigin(siteUrl, getRequestURL(event).origin),
    stores.flatMap((store) => store.slug ?? []),
  )
})
