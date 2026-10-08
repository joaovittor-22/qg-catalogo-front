<script setup lang="ts">
import { FolderTreeIcon, PencilIcon, PlusIcon } from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'
import { catalogCategorySchema } from '~/features/platform/schemas'

type Category = components['schemas']['CatalogoCategoriaResponse']
definePageMeta({ layout: 'platform', middleware: 'platform' })
const filter = ref('')
const query = computed(() => (filter.value.trim() ? { filtro: filter.value.trim() } : undefined))
const {
  data: categories,
  status,
  error,
  refresh,
} = await useFetch<Category[]>('/api/platform/catalogo/categorias', { query })
const editingId = ref<number>()
const form = reactive({ nome: '', ordem: 0, ativo: true })
const busy = ref(false)
const feedback = ref('')
function edit(item: Category) {
  editingId.value = item.id
  form.nome = item.nome ?? ''
  form.ordem = item.ordem ?? 0
  form.ativo = item.ativo ?? true
}
function clear() {
  editingId.value = undefined
  form.nome = ''
  form.ordem = 0
  form.ativo = true
}
async function save() {
  const parsed = catalogCategorySchema.safeParse(form)
  if (!parsed.success) {
    feedback.value = parsed.error.issues[0]?.message ?? 'Revise os campos.'
    return
  }
  busy.value = true
  feedback.value = ''
  try {
    const path = editingId.value
      ? `/api/platform/catalogo/categorias/${editingId.value}`
      : '/api/platform/catalogo/categorias'
    await $fetch(path, { method: editingId.value ? 'PUT' : 'POST', body: parsed.data })
    feedback.value = editingId.value ? 'Categoria atualizada.' : 'Categoria criada.'
    clear()
    await refresh()
  } catch {
    feedback.value = 'Não foi possível salvar a categoria. Tente novamente.'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Catálogo global"
      title="Categorias"
      description="Organize a estrutura que pode ser compartilhada com todas as lojas."
    />
    <div class="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
      <section>
        <SearchInput
          v-model="filter"
          class="mb-4"
          placeholder="Buscar categoria global"
        /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
          v-else-if="error"
          title="Não foi possível carregar as categorias"
          @retry="refresh"
        /><EmptyState v-else-if="!categories?.length" title="Nenhuma categoria encontrada"
          ><FolderTreeIcon class="mx-auto"
        /></EmptyState>
        <div v-else class="space-y-3">
          <UiCard v-for="item in categories" :key="item.id" class="flex items-center gap-4"
            ><span class="grid size-11 place-items-center rounded-xl bg-[var(--color-secondary)]"
              ><FolderTreeIcon :size="18"
            /></span>
            <div class="flex-1">
              <strong>{{ item.nome }}</strong>
              <p class="text-sm text-[var(--color-muted)]">
                {{ item.totalProdutos ?? 0 }} produtos · ordem {{ item.ordem ?? 0 }}
              </p>
            </div>
            <UiBadge :tone="item.ativo ? 'success' : 'neutral'">{{
              item.ativo ? 'Ativa' : 'Inativa'
            }}</UiBadge
            ><UiButton
              size="icon"
              variant="ghost"
              :aria-label="`Editar ${item.nome}`"
              @click="edit(item)"
              ><PencilIcon :size="17" /></UiButton
          ></UiCard>
        </div>
      </section>
      <UiCard class="sticky top-6 space-y-4"
        ><h2 class="font-[var(--font-display)] text-xl">
          {{ editingId ? 'Editar categoria' : 'Nova categoria' }}
        </h2>
        <p v-if="feedback" role="status" class="rounded-lg bg-[var(--color-secondary)] p-3 text-sm">
          {{ feedback }}
        </p>
        <label class="block text-sm font-bold"
          >Nome<UiInput v-model="form.nome" class="mt-1" /></label
        ><label class="block text-sm font-bold"
          >Ordem<UiInput v-model="form.ordem" type="number" min="0" class="mt-1" /></label
        ><label class="flex items-center justify-between font-bold"
          >Categoria ativa<UiSwitch v-model="form.ativo"
        /></label>
        <div class="flex gap-2">
          <UiButton v-if="editingId" class="flex-1" variant="outline" @click="clear"
            >Cancelar</UiButton
          ><UiButton class="flex-1" :disabled="busy" @click="save"
            ><PlusIcon :size="17" />{{ editingId ? 'Salvar' : 'Criar' }}</UiButton
          >
        </div></UiCard
      >
    </div>
  </div>
</template>
