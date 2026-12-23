import { isCrossSiteWrite } from '~~/server/utils/request-guard'

export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api/')) return
  const crossSite = isCrossSiteWrite(event.method, getRequestURL(event).origin, {
    origin: getHeader(event, 'origin'),
    fetchSite: getHeader(event, 'sec-fetch-site'),
  })
  if (crossSite) throw createError({ statusCode: 403, statusMessage: 'Origem não permitida' })
})
