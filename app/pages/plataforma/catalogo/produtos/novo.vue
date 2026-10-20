<script setup lang="ts">
import CatalogProductForm from '~/features/platform/components/CatalogProductForm.vue'
import { ArrowLeftIcon } from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'

type Category = components['schemas']['CatalogoCategoriaResponse']
type ProductRequest = components['schemas']['CatalogoProdutoRequest']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const {
  data: categories,
  status,
  error,
  refresh,
} = await useFetch<Category[]>('/api/platform/catalogo/categorias')
const saving = ref(false)
const feedback = ref('')
async function save(body: ProductRequest) {
  saving.value = true
  feedback.value = ''
  try {
    await $fetch('/api/platform/catalogo/produtos', { method: 'POST', body })
    await navigateTo('/plataforma/catalogo/produtos')
  } catch {
    feedback.value = 'Não foi possível criar o produto. Revise os dados e tente novamente.'
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo global"
      title="Novo produto"
      description="Cadastre um produto reutilizável pelas lojas."
      ><template #actions
        ><NuxtLink to="/plataforma/catalogo/produtos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar as categorias"
      @retry="refresh"
    /><template v-else
      ><p
        v-if="feedback"
        role="alert"
        class="mx-auto mb-4 max-w-3xl rounded-xl bg-[color-mix(in_srgb,var(--color-danger),white_90%)] p-3 text-sm text-[var(--color-danger)]"
      >
        {{ feedback }}
      </p>
      <CatalogProductForm :categories="categories ?? []" :saving="saving" @submit="save"
    /></template>
  </div>
</template>
