import type { components } from '~~/shared/api/generated/schema'
import { forwardImage } from '~~/server/utils/forward-image'

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id || !/^\d{1,18}$/.test(id))
    throw createError({ statusCode: 400, statusMessage: 'Banner inválido' })
  return forwardImage<components['schemas']['BannerResponse']>(
    event,
    `/api/admin/banners/${id}/imagem`,
  )
})
