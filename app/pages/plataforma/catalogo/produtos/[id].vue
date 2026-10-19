<script setup lang="ts">
import { ArrowLeftIcon } from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'
import CatalogProductForm from '~/features/platform/components/CatalogProductForm.vue'

type Product = components['schemas']['CatalogoProdutoResponse']
type Category = components['schemas']['CatalogoCategoriaResponse']
type ProductRequest = components['schemas']['CatalogoProdutoRequest']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const route = useRoute()
const id = Number(route.params.id)
if (!Number.isInteger(id) || id <= 0)
  throw createError({ statusCode: 404, statusMessage: 'Produto não encontrado' })
// Repassa o cookie da sessão também na montagem no servidor (F5 ou link direto).
const fetchDaRequisicao = useRequestFetch()
const { data, status, error, refresh } = await useAsyncData(`platform-product-${id}`, async () => {
  const [products, categories] = await Promise.all([
    fetchDaRequisicao<Product[]>('/api/platform/catalogo/produtos'),
    fetchDaRequisicao<Category[]>('/api/platform/catalogo/categorias'),
  ])
  return { product: products.find((item) => item.id === id), categories }
})
const saving = ref(false)
const feedback = ref('')
async function save(body: ProductRequest) {
  saving.value = true
  feedback.value = ''
  try {
    await $fetch(`/api/platform/catalogo/produtos/${id}`, { method: 'PUT', body })
    await navigateTo('/plataforma/catalogo/produtos')
  } catch {
    feedback.value = 'Não foi possível atualizar o produto. Tente novamente.'
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo global"
      title="Editar produto"
      description="Atualize os dados compartilhados deste item."
      ><template #actions
        ><NuxtLink to="/plataforma/catalogo/produtos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar o produto"
      @retry="refresh"
    /><EmptyState v-else-if="!data?.product" title="Produto não encontrado" /><template v-else
      ><p
        v-if="feedback"
        role="alert"
        class="mx-auto mb-4 max-w-3xl rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
      >
        {{ feedback }}
      </p>
      <CatalogProductForm
        :key="data.product.id"
        :categories="data.categories"
        :initial="data.product"
        :saving="saving"
        @submit="save"
    /></template>
  </div>
</template>
