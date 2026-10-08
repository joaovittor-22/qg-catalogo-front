<script setup lang="ts">
import { ArrowLeftIcon, CheckCircle2Icon, ShapesIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
type Item = components['schemas']['CatalogoCategoriaResponse']
type Result = components['schemas']['ResultadoImportacaoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const search = ref('')
const selected = ref<number[]>([])
const withProducts = ref(false)
const saving = ref(false)
const result = ref<Result>()
const {
  data: items,
  status,
  error,
  refresh,
} = await useFetch<Item[]>('/api/admin/importar/categorias')
const filtered = computed(() =>
  (items.value ?? []).filter(
    (item) => !search.value || item.nome?.toLowerCase().includes(search.value.toLowerCase()),
  ),
)
async function importItems() {
  saving.value = true
  try {
    result.value = await $fetch<Result>('/api/admin/importar/categorias', {
      method: 'POST',
      body: { catalogoCategoriaIds: selected.value, importarProdutos: withProducts.value },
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
      title="Importar categorias"
      description="Traga a estrutura do catálogo para sua loja."
      ><template #actions
        ><NuxtLink to="/admin/categorias"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ></template
      ></PageHeader
    ><SearchInput v-model="search" class="mb-4" placeholder="Buscar categoria" /><label
      class="mb-4 flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 font-bold"
      >Importar também os produtos<UiSwitch v-model="withProducts"
    /></label>
    <p v-if="result" class="mb-4 flex gap-2 rounded-xl bg-[var(--color-secondary)] p-3 text-sm">
      <CheckCircle2Icon :size="18" />{{ result.importados ?? 0 }} importados;
      {{ result.ignorados ?? 0 }} ignorados.
    </p>
    <AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível consultar o catálogo"
      @retry="refresh"
    />
    <div v-else class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
        /><ShapesIcon :size="20" />
        <div class="flex-1">
          <strong>{{ item.nome }}</strong>
          <p class="text-sm text-[var(--color-muted)]">{{ item.totalProdutos ?? 0 }} produtos</p>
        </div>
        <UiBadge :tone="item.jaEstaNaSuaLoja ? 'success' : 'neutral'">{{
          item.jaEstaNaSuaLoja ? 'Na loja' : 'Disponível'
        }}</UiBadge></UiCard
      >
    </div>
    <UiButton
      v-if="selected.length"
      class="sticky bottom-24 mt-4 w-full md:bottom-4"
      :disabled="saving"
      @click="importItems"
      >Importar {{ selected.length }} categoria{{ selected.length === 1 ? '' : 's' }}</UiButton
    >
  </div>
</template>
