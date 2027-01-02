import type { Product } from '../../storefront/types'
import { parseViewed, withViewed } from '../viewed-products'

const DAYS_KEPT = 90

/** O que a pessoa já viu na loja. O cookie tem só os códigos; nome e preço de hoje vêm da loja. */
export function useViewedProducts(slug: string) {
  const cookie = useCookie<string>(`vistos_${slug}`, {
    path: `/${slug}`,
    maxAge: DAYS_KEPT * 24 * 60 * 60,
    sameSite: 'lax',
    secure: !import.meta.dev,
    // O padrão leria "12" como número.
    encode: (value) => value,
    decode: (value) => value ?? '',
    default: () => '',
  })
  const known = shallowRef(new Map<number, Product>())
  /** Já perguntados à loja: o que saiu dela não é pedido de novo. */
  const asked = new Set<number>()
  const products = computed(() =>
    parseViewed(cookie.value).flatMap((id) => known.value.get(id) ?? []),
  )

  function keep(found: Product[]) {
    const next = new Map(known.value)
    for (const product of found) if (product.id) next.set(product.id, product)
    known.value = next
  }

  function remember(product: Product) {
    if (!product.id) return
    cookie.value = withViewed(cookie.value, product.id)
    keep([product])
  }

  /** Uma consulta só, quando a pessoa vai buscar: depois disso, digitar não chama o servidor. */
  async function load() {
    const ids = parseViewed(cookie.value).filter((id) => !known.value.has(id) && !asked.has(id))
    if (!ids.length) return
    ids.forEach((id) => asked.add(id))
    try {
      keep(
        await $fetch<Product[]>(`/api/storefront/${encodeURIComponent(slug)}/products/current`, {
          query: { ids: ids.join(',') },
        }),
      )
    } catch {
      // Sem as sugestões, a busca continua funcionando: tenta de novo na próxima vez.
      ids.forEach((id) => asked.delete(id))
    }
  }

  return { products, remember, load }
}
