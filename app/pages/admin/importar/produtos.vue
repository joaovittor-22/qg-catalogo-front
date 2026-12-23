<script setup lang="ts">
import { measureOf, priceSuffix } from '~/features/products/utils/measure'
import { ArrowLeftIcon, CheckCircle2Icon, PackageOpenIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
type Item = components['schemas']['CatalogoProdutoResponse']
type Result = components['schemas']['ResultadoImportacaoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const search = ref('')
const selected = ref<number[]>([])
const saving = ref(false)
const result = ref<Result>()
const {
  data: items,
  status,
  error,
  refresh,
} = await useFetch<Item[]>('/api/admin/importar/produtos')
const filtered = computed(() =>
  (items.value ?? []).filter(
    (item) => !search.value || matchesSearch(`${item.nome} ${item.categoriaNome}`, search.value),
  ),
)
const available = computed(() =>
  filtered.value.filter((item) => !item.jaEstaNaSuaLoja && item.id).map((item) => item.id!),
)
function toggleAll() {
  selected.value = available.value.every((id) => selected.value.includes(id))
    ? selected.value.filter((id) => !available.value.includes(id))
    : [...new Set([...selected.value, ...available.value])]
}
async function importItems() {
  saving.value = true
  try {
    result.value = await $fetch<Result>('/api/admin/importar/produtos', {
      method: 'POST',
      body: { catalogoProdutoIds: selected.value },
    })
    selected.value = []
    await refresh()
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo compartilhado"
      title="Importar produtos"
      description="Escolha itens prontos e ajuste preço ou foto depois."
      ><template #actions
        ><NuxtLink to="/admin/produtos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <div class="mb-4 grid gap-3 md:grid-cols-[1fr_auto]">
      <SearchInput v-model="search" /><UiButton variant="outline" @click="toggleAll"
        >Selecionar disponíveis</UiButton
      >
    </div>
    <p
      v-if="result"
      class="mb-4 flex gap-2 rounded-xl bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
    >
      <CheckCircle2Icon :size="18" />{{ result.importados ?? 0 }} importados;
      {{ result.ignorados ?? 0 }} ignorados.
    </p>
    <AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível consultar o catálogo"
      @retry="refresh"
    /><EmptyState v-else-if="!filtered.length" title="Nenhum produto disponível" />
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <UiCard
        v-for="item in filtered"
        :key="item.id"
        class="flex items-center gap-3"
        :class="item.jaEstaNaSuaLoja ? 'opacity-60' : ''"
        ><input
          v-if="item.id"
          v-model="selected"
          type="checkbox"
          :value="item.id"
          :disabled="item.jaEstaNaSuaLoja"
          class="size-5 accent-[var(--color-primary)]"
        /><span class="grid size-12 place-items-center rounded-xl bg-[var(--color-secondary)]"
          ><PackageOpenIcon :size="20"
        /></span>
        <div class="min-w-0 flex-1">
          <strong>{{ item.nome }}</strong>
          <p class="text-sm text-[var(--color-muted)]">
            {{ item.categoriaNome }} · <MoneyDisplay :value="item.precoSugerido ?? 0" />{{
              priceSuffix(measureOf(item))
            }}
          </p>
        </div>
        <UiBadge :tone="item.jaEstaNaSuaLoja ? 'success' : 'neutral'">{{
          item.jaEstaNaSuaLoja ? 'Já está na loja' : 'Disponível'
        }}</UiBadge></UiCard
      >
    </div>
    <div
      v-if="selected.length"
      class="sticky bottom-24 mt-4 rounded-2xl bg-[var(--color-foreground)] p-3 text-white shadow-[var(--shadow-lg)] md:bottom-4"
    >
      <UiButton class="w-full" :disabled="saving" @click="importItems"
        >Importar {{ selected.length }} produto{{ selected.length === 1 ? '' : 's' }}</UiButton
      >
    </div>
  </div>
</template>
