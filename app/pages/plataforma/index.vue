<script setup lang="ts">
import { ArrowUpRightIcon, Building2Icon, FolderTreeIcon, PackageIcon } from '@lucide/vue'
import type { components } from '../../../shared/api/generated/schema'
definePageMeta({ layout: 'platform', middleware: 'platform' })
useHead({ title: 'Administração da plataforma — Mesa' })
const { data, status, error, refresh } = await useAsyncData('platform-overview', async () => {
  const [tenants, products, categories] = await Promise.all([
    $fetch<components['schemas']['TenantResponse'][]>('/api/platform/tenants'),
    $fetch<components['schemas']['CatalogoProdutoResponse'][]>('/api/platform/catalogo/produtos'),
    $fetch<components['schemas']['CatalogoCategoriaResponse'][]>(
      '/api/platform/catalogo/categorias',
    ),
  ])
  return { tenants, products, categories }
})
const cards = computed(() => [
  {
    label: 'Lojas',
    value: data.value?.tenants.length ?? 0,
    to: '/plataforma/tenants',
    icon: Building2Icon,
  },
  {
    label: 'Produtos globais',
    value: data.value?.products.length ?? 0,
    to: '/plataforma/catalogo/produtos',
    icon: PackageIcon,
  },
  {
    label: 'Categorias globais',
    value: data.value?.categories.length ?? 0,
    to: '/plataforma/catalogo/categorias',
    icon: FolderTreeIcon,
  },
])
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Operação global"
      title="Administração da plataforma"
      description="Gerencie lojas e o catálogo compartilhado sem misturar o contexto de cada tenant."
    /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar a plataforma"
      @retry="refresh"
    />
    <div v-else class="grid gap-4 md:grid-cols-3">
      <NuxtLink v-for="card in cards" :key="card.to" :to="card.to"
        ><UiCard class="h-full transition hover:-translate-y-1 hover:shadow-[var(--shadow-md)]"
          ><span
            class="grid size-11 place-items-center rounded-xl bg-[var(--color-secondary)] text-[var(--color-primary)]"
            ><component :is="card.icon"
          /></span>
          <p class="mt-5 text-sm text-[var(--color-muted)]">{{ card.label }}</p>
          <div class="flex items-end justify-between">
            <strong class="font-[var(--font-display)] text-4xl">{{ card.value }}</strong
            ><ArrowUpRightIcon /></div></UiCard
      ></NuxtLink>
    </div>
  </div>
</template>
