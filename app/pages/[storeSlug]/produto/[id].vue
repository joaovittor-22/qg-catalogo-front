<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import type { CartDraft } from '~/features/cart/types'
import { useCartStore } from '~/features/cart/stores/cart'
import { draftOf, productQuantity } from '~/features/cart/utils/cart'
import type { Product, ProductDetails as Details } from '~/features/storefront/types'
import ProductConfigurator from '~/features/products/components/ProductConfigurator.vue'
import ProductDetails from '~/features/products/components/ProductDetails.vue'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import { reportUsage } from '~/features/usage/usage'
import { useViewedProducts } from '~/features/viewed-products/composables/useViewedProducts'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const id = String(route.params.id)
const cart = useCartStore()
const viewed = useViewedProducts(slug)
const {
  data: product,
  error,
  status,
  refresh,
} = await useFetch<Product>(
  `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(id)}`,
)
useErrorStatus(error)
const { data: storeType } = await useFetch(`/api/storefront/${encodeURIComponent(slug)}/type`)
// Sem elas o produto aparece do mesmo jeito: a falha não vira erro na tela.
const { data: details } = await useFetch<Details>(
  `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(id)}/details`,
)
// Só para a aba e para o link compartilhado: produto não entra no buscador (server/utils/indexing).
usePageSeo(() => ({
  title: product.value ? `${product.value.nome} — ${BRAND}` : `Produto indisponível — ${BRAND}`,
  description: 'Veja o produto e adicione à sua lista de compras.',
  path: `/${slug}/produto/${id}`,
  image: product.value?.fotoUrl,
}))
const added = ref<string>()
onMounted(() => {
  cart.setTenant(slug)
  if (product.value?.id === undefined) return
  viewed.remember(product.value)
  reportUsage(slug, { evento: 'PRODUTO', produtoIds: [product.value.id] })
})

function add(draft: CartDraft) {
  cart.addItem(draft)
  navigateTo(`/${slug}`)
}
async function addTogether(other: Product) {
  cart.addItem(draftOf(other))
  viewed.remember(other)
  added.value = undefined
  await nextTick()
  added.value = other.nome
}
</script>

<template>
  <div>
    <NuxtLink :to="`/${slug}`" class="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold"
      ><ChevronLeftIcon :size="20" />Voltar ao cardápio</NuxtLink
    >
    <StorefrontSkeleton v-if="status === 'pending'" />
    <ErrorState v-else-if="error" title="Produto indisponível" @retry="refresh" />
    <template v-else-if="product">
      <ReferenceStoreNotice :type="storeType?.tipo" class="mb-4" />
      <ProductConfigurator
        :product="product"
        :in-cart="productQuantity(cart.lines, product.id)"
        @add="add"
      >
        <ProductDetails
          v-if="details"
          :details="details"
          :price-hint="storeType?.tipo === 'PUBLICA'"
          :added="added"
          @select="navigateTo(`/${slug}/produto/${$event.id}`)"
          @quick-add="addTogether"
        />
      </ProductConfigurator>
    </template>
  </div>
</template>
