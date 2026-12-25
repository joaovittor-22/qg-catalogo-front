import type { ProductDetails } from '../../storefront/types'

/**
 * Informações e "Peça também" do produto aberto no painel. Carrega depois do produto e, se falhar, o
 * painel segue sem elas: não atrapalha a compra.
 */
export function useProductDetails(
  slug: MaybeRefOrGetter<string>,
  productId: MaybeRefOrGetter<number | undefined>,
) {
  const details = ref<ProductDetails>()
  watch(
    () => toValue(productId),
    async (id) => {
      details.value = undefined
      if (id === undefined) return
      const loaded = await $fetch<ProductDetails>(
        `/api/storefront/${encodeURIComponent(toValue(slug))}/products/${id}/details`,
      ).catch(() => undefined)
      // Trocou de produto enquanto carregava.
      if (toValue(productId) === id) details.value = loaded
    },
  )
  return details
}
