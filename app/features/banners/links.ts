import type { RouteLocationRaw } from 'vue-router'
import type { StoreBanner } from '../storefront/types'

/** Para onde o banner leva dentro da loja; sem destino, é só uma imagem. */
export function bannerLink(slug: string, banner: StoreBanner): RouteLocationRaw | undefined {
  const path = `/${slug}`
  switch (banner.destinoTipo) {
    case 'SECAO':
      return {
        path,
        query: banner.categoriaId
          ? { categoria: String(banner.categoriaId) }
          : { secao: banner.destinoValor },
      }
    case 'BUSCA':
      return { path, query: { busca: banner.destinoValor } }
    case 'PRODUTO':
      return `${path}/produto/${encodeURIComponent(banner.destinoValor ?? '')}`
    default:
      return undefined
  }
}
