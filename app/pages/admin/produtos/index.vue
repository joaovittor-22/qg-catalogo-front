<script setup lang="ts">
import { measureOf, priceSuffix } from '~/features/products/utils/measure'
import { DownloadIcon, PackageOpenIcon, PlusIcon, PowerIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import type { SeasonPeriod } from '~/features/seasonal/seasonal'
type Product = components['schemas']['ProdutoResponse']
type Preview = components['schemas']['PreviaRemocaoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Produtos — ${BRAND}` })
const search = ref('')
const query = ref('')
const selected = ref<number[]>([])
const busy = ref(false)
const confirmOpen = ref(false)
const preview = ref<Preview>()
const feedback = ref('')
watchDebounced(
  search,
  (value) => {
    query.value = value
  },
  { debounce: 350 },
)
const {
  data: products,
  status,
  error,
  refresh,
} = await useFetch<Product[]>('/api/admin/produtos', {
  query: computed(() => (query.value ? { filtro: query.value } : {})),
})
const { data: seasons } = await useFetch<SeasonPeriod[]>('/api/admin/sazonais')
/** Ativo, mas escondido do cliente até a época chegar. */
const outOfSeason = (product: Product) =>
  seasons.value?.some((season) => season.tipo === product.sazonal && !season.noAr) ?? false
const visibleIds = computed(() =>
  (products.value ?? []).flatMap((item) => (item.id ? [item.id] : [])),
)
const allSelected = computed(
  () => visibleIds.value.length > 0 && visibleIds.value.every((id) => selected.value.includes(id)),
)
function toggleAll() {
  selected.value = allSelected.value
    ? selected.value.filter((id) => !visibleIds.value.includes(id))
    : [...new Set([...selected.value, ...visibleIds.value])]
}
async function activate(ativo: boolean) {
  if (!selected.value.length) return
  busy.value = true
  try {
    await $fetch('/api/admin/produtos/ativacao', {
      method: 'PATCH',
      body: { ids: selected.value, ativo },
    })
    selected.value = []
    await refresh()
  } finally {
    busy.value = false
  }
}
async function askRemove() {
  busy.value = true
  try {
    preview.value = await $fetch<Preview>('/api/admin/produtos/previa-remocao', {
      method: 'POST',
      body: { ids: selected.value },
    })
    confirmOpen.value = true
  } finally {
    busy.value = false
  }
}
async function remove() {
  busy.value = true
  try {
    const result = await $fetch<components['schemas']['ResultadoRemocaoResponse']>(
      '/api/admin/produtos/remocao',
      { method: 'POST', body: { ids: selected.value } },
    )
    selected.value = []
    feedback.value =
      result.mensagens?.join(' ') ||
      `${(result.removidosCatalogo ?? 0) + (result.removidosProprios ?? 0)} produto(s) removido(s).`
    await refresh()
  } finally {
    busy.value = false
  }
}
const photo = usePhoto()
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Painel da loja"
      title="Produtos"
      description="Gerencie seu catálogo, preços e disponibilidade."
      ><template #actions
        ><NuxtLink to="/admin/importar/produtos"
          ><UiButton variant="outline"><DownloadIcon :size="17" />Importar</UiButton></NuxtLink
        ><NuxtLink to="/admin/produtos/novo"
          ><UiButton><PlusIcon :size="17" />Novo produto</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <div class="mb-4 grid gap-3 md:grid-cols-[1fr_auto]">
      <SearchInput v-model="search" /><UiButton variant="outline" @click="toggleAll">{{
        allSelected ? 'Desmarcar visíveis' : 'Selecionar visíveis'
      }}</UiButton>
    </div>
    <p
      v-if="feedback"
      role="status"
      class="mb-4 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
    >
      {{ feedback }}
    </p>
    <AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar os produtos"
      @retry="refresh"
    /><EmptyState
      v-else-if="!products?.length"
      title="Nenhum produto encontrado"
      description="Cadastre ou importe produtos para montar seu cardápio."
      ><PackageOpenIcon class="mx-auto text-[var(--color-primary)]"
    /></EmptyState>
    <div v-else class="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
      <UiCard
        v-for="product in products"
        :key="product.id"
        class="group flex items-center gap-3 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
        ><input
          v-if="product.id"
          v-model="selected"
          type="checkbox"
          :value="product.id"
          :aria-label="`Selecionar ${product.nome}`"
          class="size-5 accent-[var(--color-primary)]"
        />
        <div
          class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--color-secondary)]"
        >
          <img
            v-if="product.fotoUrl"
            :src="photo(product.fotoUrl, 'p')"
            :alt="product.nome"
            width="56"
            height="56"
            loading="lazy"
            decoding="async"
            class="size-full object-cover"
          /><PackageOpenIcon v-else :size="22" class="text-[var(--color-primary)]" />
        </div>
        <div class="min-w-0 flex-1">
          <NuxtLink
            :to="`/admin/produtos/${product.id}`"
            class="font-bold hover:text-[var(--color-primary)]"
            >{{ product.nome }}</NuxtLink
          >
          <p class="truncate text-sm text-[var(--color-muted)]">{{ product.categoriaNome }}</p>
          <div class="mt-1 flex flex-wrap gap-1">
            <UiBadge :tone="product.ativo ? 'success' : 'neutral'">{{
              product.ativo ? 'Ativo' : 'Inativo'
            }}</UiBadge
            ><UiBadge :tone="product.origem === 'PROPRIO' ? 'warning' : 'neutral'">{{
              product.origem === 'PROPRIO' ? 'Próprio' : 'Catálogo'
            }}</UiBadge
            ><UiBadge v-if="product.ativo && outOfSeason(product)" tone="warning"
              >Fora de época</UiBadge
            >
          </div>
        </div>
        <span class="whitespace-nowrap"
          ><MoneyDisplay :value="product.precoEfetivo ?? product.preco ?? 0" />{{
            priceSuffix(measureOf(product))
          }}</span
        ></UiCard
      >
    </div>
    <BulkActionBar :count="selected.length" @clear="selected = []"
      ><UiButton size="sm" variant="secondary" :disabled="busy" @click="activate(true)"
        ><PowerIcon :size="16" />Ativar</UiButton
      ><UiButton size="sm" variant="outline" :disabled="busy" @click="activate(false)"
        >Desativar</UiButton
      ><UiButton size="sm" variant="danger" :disabled="busy" @click="askRemove"
        ><Trash2Icon :size="16" />Remover</UiButton
      ></BulkActionBar
    >
    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover produtos?"
      :description="`${preview?.totalProprios ?? 0} próprios e ${preview?.totalCatalogo ?? 0} importados serão removidos. ${preview?.mensagens?.join(' ') ?? ''}`"
      @confirm="remove"
    />
  </div>
</template>
