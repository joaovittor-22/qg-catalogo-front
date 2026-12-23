<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import type { CartDraft } from '~/features/cart/types'
import { useCartStore } from '~/features/cart/stores/cart'
import type { Product } from '~/features/storefront/types'
import ProductConfigurator from '~/features/products/components/ProductConfigurator.vue'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const id = String(route.params.id)
const cart = useCartStore()
const {
  data: product,
  error,
  status,
  refresh,
} = await useFetch<Product>(
  `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(id)}`,
)
const { data: storeType } = await useFetch(`/api/storefront/${encodeURIComponent(slug)}/type`)
onMounted(() => cart.setTenant(slug))

function add(draft: CartDraft) {
  cart.addItem(draft)
  navigateTo(`/${slug}`)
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
      <ProductConfigurator :product="product" @add="add" />
    </template>
  </div>
</template>
