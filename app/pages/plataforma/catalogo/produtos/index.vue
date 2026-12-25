<script setup lang="ts">
import { measureOf, priceSuffix } from '~/features/products/utils/measure'
import { PackageIcon, PencilIcon, PlusIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'

type Product = components['schemas']['CatalogoProdutoResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const filter = ref('')
const query = computed(() => (filter.value.trim() ? { filtro: filter.value.trim() } : undefined))
const {
  data: products,
  status,
  error,
  refresh,
} = await useFetch<Product[]>('/api/platform/catalogo/produtos', { query })
const selected = ref<Product>()
const confirmOpen = ref(false)
const feedback = ref('')
const busy = ref(false)

function askDelete(product: Product) {
  selected.value = product
  confirmOpen.value = true
}
async function remove() {
  if (!selected.value?.id) return
  busy.value = true
  try {
    await $fetch(`/api/platform/catalogo/produtos/${selected.value.id}`, { method: 'DELETE' })
    feedback.value = 'Produto removido do catálogo global.'
    await refresh()
  } catch {
    feedback.value = 'Não foi possível remover o produto. Tente novamente.'
  } finally {
    busy.value = false
  }
}
const photo = usePhoto()
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Catálogo global"
      title="Produtos"
      description="Produtos compartilhados que podem ser importados pelas lojas."
    >
      <template #actions
        ><NuxtLink to="/plataforma/catalogo/produtos/novo"
          ><UiButton><PlusIcon :size="17" />Novo produto</UiButton></NuxtLink
        ></template
      >
    </PageHeader>
    <p
      v-if="feedback"
      role="status"
      class="mb-4 rounded-xl bg-[var(--color-secondary)] p-3 text-sm"
    >
      {{ feedback }}
    </p>
    <SearchInput v-model="filter" class="mb-4" placeholder="Buscar no catálogo global" />
    <AdminListSkeleton v-if="status === 'pending'" />
    <ErrorState v-else-if="error" title="Não foi possível carregar os produtos" @retry="refresh" />
    <EmptyState v-else-if="!products?.length" title="Nenhum produto encontrado"
      ><PackageIcon class="mx-auto"
    /></EmptyState>
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <UiCard v-for="product in products" :key="product.id" class="flex items-center gap-4">
        <img
          v-if="product.fotoUrl"
          :src="photo(product.fotoUrl, 'p')"
          :alt="''"
          width="56"
          height="56"
          class="size-14 rounded-xl object-cover"
          loading="lazy"
        />
        <span
          v-else
          class="grid size-14 shrink-0 place-items-center rounded-xl bg-[var(--color-secondary)]"
          ><PackageIcon
        /></span>
        <div class="min-w-0 flex-1">
          <strong class="block truncate">{{ product.nome }}</strong>
          <p class="text-sm text-[var(--color-muted)]">
            {{ product.categoriaNome }} · {{ formatCurrency(product.precoSugerido ?? 0)
            }}{{ priceSuffix(measureOf(product)) }}
          </p>
        </div>
        <UiBadge :tone="product.ativo ? 'success' : 'neutral'">{{
          product.ativo ? 'Ativo' : 'Inativo'
        }}</UiBadge>
        <NuxtLink v-if="product.id" :to="`/plataforma/catalogo/produtos/${product.id}`"
          ><UiButton size="icon" variant="ghost" :aria-label="`Editar ${product.nome}`"
            ><PencilIcon :size="17" /></UiButton
        ></NuxtLink>
        <UiButton
          size="icon"
          variant="ghost"
          :disabled="busy"
          :aria-label="`Remover ${product.nome}`"
          @click="askDelete(product)"
          ><Trash2Icon :size="17"
        /></UiButton>
      </UiCard>
    </div>
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover produto?"
      :description="`${selected?.nome ?? 'Este produto'} será removido do catálogo global.`"
      @confirm="remove"
    />
  </div>
</template>
