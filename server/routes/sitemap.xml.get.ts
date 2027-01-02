import type { components } from '~~/shared/api/generated/schema'
import { siteOrigin, sitemapXml } from '~~/server/utils/indexing'
import { upstreamFetch } from '~~/server/utils/upstream'

/** A página inicial, as lojas públicas e as que vendem e autorizaram o Google. Produto não entra. */
export default defineEventHandler(async (event) => {
  const stores = await upstreamFetch<components['schemas']['LojaPublicaResponse'][]>(
    event,
    '/api/lojas-publicas',
  )
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const { siteUrl } = useRuntimeConfig(event).public
  return sitemapXml(siteOrigin(siteUrl, getRequestURL(event).origin), stores)
})
