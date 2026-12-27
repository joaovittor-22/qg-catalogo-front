import { robotsTxt, siteOrigin } from '~~/server/utils/indexing'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const { siteUrl } = useRuntimeConfig(event).public
  return robotsTxt(siteOrigin(siteUrl, getRequestURL(event).origin))
})
