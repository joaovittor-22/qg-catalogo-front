<script setup lang="ts">
import { DownloadIcon, PencilIcon, PlusIcon, ShapesIcon, Trash2Icon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
type Category = components['schemas']['CategoriaResponse']
type Preview = components['schemas']['PreviaRemocaoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const search = ref('')
const selected = ref<number[]>([])
const editingId = ref<number>()
const name = ref('')
const order = ref(0)
const active = ref(true)
const busy = ref(false)
const confirmOpen = ref(false)
const preview = ref<Preview>()
const feedback = ref('')
const {
  data: categories,
  status,
  error,
  refresh,
} = await useFetch<Category[]>('/api/admin/categorias')
const filtered = computed(() =>
  (categories.value ?? []).filter(
    (item) => !search.value || item.nome?.toLowerCase().includes(search.value.toLowerCase()),
  ),
)
function edit(item: Category) {
  editingId.value = item.id
  name.value = item.nome ?? ''
  order.value = item.ordem ?? 0
  active.value = item.ativo ?? true
}
function clear() {
  editingId.value = undefined
  name.value = ''
  order.value = 0
  active.value = true
}
async function save() {
  if (!name.value.trim()) return
  busy.value = true
  try {
    const body = { nome: name.value.trim(), ordem: order.value, ativo: active.value }
    if (editingId.value)
      await $fetch(`/api/admin/categorias/${editingId.value}`, { method: 'PUT', body })
    else await $fetch('/api/admin/categorias', { method: 'POST', body })
    clear()
    await refresh()
  } finally {
    busy.value = false
  }
}
async function activate(ativo: boolean) {
  busy.value = true
  try {
    await $fetch('/api/admin/categorias/ativacao', {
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
    preview.value = await $fetch<Preview>('/api/admin/categorias/previa-remocao', {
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
      '/api/admin/categorias/remocao',
      { method: 'POST', body: { ids: selected.value } },
    )
    selected.value = []
    feedback.value =
      result.mensagens?.join(' ') ||
      `${(result.removidosCatalogo ?? 0) + (result.removidosProprios ?? 0)} categoria(s) removida(s).`
    await refresh()
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Organização do cardápio"
      title="Categorias"
      description="Agrupe produtos e defina a ordem de exibição."
      ><template #actions
        ><NuxtLink to="/admin/importar/categorias"
          ><UiButton variant="outline"><DownloadIcon :size="17" />Importar</UiButton></NuxtLink
        ></template
      ></PageHeader
    >
    <div class="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
      <div>
        <p
          v-if="feedback"
          role="status"
          class="mb-4 rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
        >
          {{ feedback }}
        </p>
        <SearchInput
          v-model="search"
          class="mb-4"
          placeholder="Buscar categoria"
        /><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
          v-else-if="error"
          title="Não foi possível carregar as categorias"
          @retry="refresh"
        /><EmptyState v-else-if="!filtered.length" title="Nenhuma categoria encontrada"
          ><ShapesIcon class="mx-auto"
        /></EmptyState>
        <div v-else class="space-y-3">
          <UiCard v-for="item in filtered" :key="item.id" class="flex items-center gap-3"
            ><input
              v-if="item.id"
              v-model="selected"
              type="checkbox"
              :value="item.id"
              :aria-label="`Selecionar ${item.nome}`"
              class="size-5 accent-[var(--color-primary)]" /><span
              class="grid size-11 place-items-center rounded-xl bg-[var(--color-secondary)]"
              ><ShapesIcon :size="19"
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
      </div>
      <UiCard class="sticky top-6 space-y-4"
        ><h2 class="font-[var(--font-display)] text-xl font-bold">
          {{ editingId ? 'Editar categoria' : 'Nova categoria' }}
        </h2>
        <label class="block text-sm font-bold"
          >Nome<UiInput v-model="name" class="mt-1" placeholder="Ex.: Padaria" /></label
        ><label class="block text-sm font-bold"
          >Ordem<UiInput v-model="order" type="number" class="mt-1" /></label
        ><label class="flex items-center justify-between font-bold"
          >Categoria ativa<UiSwitch v-model="active"
        /></label>
        <div class="flex gap-2">
          <UiButton v-if="editingId" class="flex-1" variant="outline" @click="clear"
            >Cancelar</UiButton
          ><UiButton class="flex-1" :disabled="busy || !name.trim()" @click="save"
            ><PlusIcon :size="17" />{{ editingId ? 'Salvar' : 'Criar' }}</UiButton
          >
        </div></UiCard
      >
    </div>
    <BulkActionBar :count="selected.length" @clear="selected = []"
      ><UiButton size="sm" variant="secondary" @click="activate(true)">Ativar</UiButton
      ><UiButton size="sm" variant="outline" @click="activate(false)">Desativar</UiButton
      ><UiButton size="sm" variant="danger" @click="askRemove"
        ><Trash2Icon :size="16" />Remover</UiButton
      ></BulkActionBar
    ><ConfirmDialog
      v-model:open="confirmOpen"
      title="Remover categorias?"
      :description="`${preview?.totalProprios ?? 0} próprias e ${preview?.totalCatalogo ?? 0} importadas serão removidas. ${preview?.mensagens?.join(' ') ?? ''}`"
      @confirm="remove"
    />
  </div>
</template>
