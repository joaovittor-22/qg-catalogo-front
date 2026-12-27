<script setup lang="ts">
import { useAuth } from '~/features/auth/composables/useAuth'
import ProductPurchaseCard from '~/features/purchasing/components/ProductPurchaseCard.vue'
import { purchaseBack } from '~/features/purchasing/purchasing'
import AdminProductForm from '~/features/products/components/AdminProductForm.vue'
import { ArrowLeftIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import type { ProductFormValue } from '~/features/products/schemas/product'
type Product = components['schemas']['ProdutoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const { user } = useAuth()
const route = useRoute()
const id = String(route.params.id)
const purchase = purchaseBack(route.query.compra)
const endpoint = `/api/admin/produtos/${id}`
const { data: product, status, error, refresh } = await useFetch<Product>(endpoint)
const canBuy = computed(
  () => user.value?.tipoLoja !== 'PUBLICA' && user.value?.papel !== 'ATENDENTE',
)
const saving = ref(false)
const message = ref('')
async function save(value: ProductFormValue) {
  saving.value = true
  try {
    product.value = await $fetch<Product>(endpoint, { method: 'PUT', body: value })
    message.value = 'Produto atualizado.'
    // O preço de venda e a unidade entram na conta da margem.
    await refreshNuxtData(`compra-${Number(id)}`)
  } catch {
    message.value = 'Não foi possível salvar.'
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo"
      :title="product?.nome ?? 'Editar produto'"
      description="Atualize preço, disponibilidade e adicionais."
      ><template #actions
        ><NuxtLink :to="purchase ?? '/admin/produtos'"
          ><UiButton variant="outline"
            ><ArrowLeftIcon :size="17" />{{ purchase ? 'Voltar ao pedido' : 'Voltar' }}</UiButton
          ></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar o produto"
      @retry="refresh"
    /><template v-else-if="product"
      ><p
        v-if="message"
        class="mb-4 rounded-xl bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
      >
        {{ message }}
      </p>
      <AdminProductForm
        :product="product"
        :saving="saving"
        :public-store="user?.tipoLoja === 'PUBLICA'"
        @save="save" />
      <ProductPurchaseCard v-if="canBuy" class="mt-5" :product-id="Number(id)" :back="purchase"
    /></template>
  </div>
</template>
