<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import { useCartStore } from '~/features/cart/stores/cart'
import type { JoinMode } from '~/features/cart/types'
import JoinCartDialog from '~/features/cart/components/JoinCartDialog.vue'
import ImportReviewDialog from '~/features/saved-lists/components/ImportReviewDialog.vue'
import SavedListCard from '~/features/saved-lists/components/SavedListCard.vue'
import SpreadsheetBar from '~/features/saved-lists/components/SpreadsheetBar.vue'
import {
  describeMissing,
  findByName,
  refreshList,
  saveProblem,
  type CurrentList,
  type SavedList,
} from '~/features/saved-lists/saved-lists'
import { useListImport, type ImportedList } from '~/features/saved-lists/composables/useListImport'
import { listsToCsv, toSavedLines } from '~/features/saved-lists/spreadsheet'
import { useSavedListsStore } from '~/features/saved-lists/stores/saved-lists'
import type { ListSummary } from '~/features/shopping-list/shopping-list'
import { slugify } from '~/features/signup/utils'
import type { Product } from '~/features/storefront/types'
import { downloadText } from '~/utils/download'
import { mapPool } from '~/utils/pool'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const cart = useCartStore()
const saved = useSavedListsStore()
const summary = useState<ListSummary | undefined>('shopping-list-summary', () => undefined)
const current = ref<Record<string, CurrentList>>({})
const errors = ref<Record<string, string>>({})
const busy = ref(false)
const joining = ref<SavedList>()
const asking = ref(false)
/** Quem veio pelo menu da loja volta para ela; os outros, para o carrinho. */
const fromStore = ref(false)
onMounted(() => {
  cart.setTenant(slug)
  saved.setTenant(slug)
  fromStore.value = Boolean(window.history.state?.fromStore)
})
useHead({ title: `Listas salvas — ${BRAND}` })

function omit<T>(record: Record<string, T>, id: string): Record<string, T> {
  const { [id]: _, ...others } = record
  return others
}

/** Preço e venda de hoje: o que está guardado no aparelho pode ser antigo. */
async function load(list: SavedList): Promise<CurrentList | undefined> {
  const known = current.value[list.id]
  if (known) return known
  errors.value = omit(errors.value, list.id)
  try {
    const ids = [...new Set(list.lines.map((line) => line.productId))]
    const products = await $fetch<Product[]>(
      `/api/storefront/${encodeURIComponent(slug)}/products/current`,
      { query: { ids: ids.join(',') } },
    )
    return (current.value[list.id] = refreshList(list, products))
  } catch {
    errors.value[list.id] = 'Não deu para conferir os produtos agora. Tente de novo.'
    return undefined
  }
}

const sheet = useListImport(slug)
const reviewing = ref(false)
const importError = ref<string>()
const importedNames = ref<string[]>([])
async function openSheet(file: File) {
  importError.value = undefined
  exportError.value = undefined
  importedNames.value = []
  await sheet.open(file)
  reviewing.value = !sheet.problem.value
}
function saveSheet(lists: ImportedList[]) {
  const added = lists.map(({ name, matches }) => ({ name, lines: toSavedLines(matches) }))
  importError.value = saveProblem(saved.saveAll(added))
  if (importError.value) return
  // A lista trocada mantém o código: os produtos conferidos antes não valem mais.
  for (const { name } of added) {
    const list = findByName(saved.named, name)
    if (list) current.value = omit(current.value, list.id)
  }
  importedNames.value = added.map(({ name }) => `“${name.trim()}”`)
  reviewing.value = false
}

const selected = ref(new Set<string>())
const chosen = computed(() => saved.lists.filter((list) => selected.value.has(list.id)))
const exporting = ref(false)
const exportError = ref<string>()
function toggleSelected(id: string, on: boolean) {
  if (on) selected.value.add(id)
  else selected.value.delete(id)
}
async function exportLists(lists: SavedList[]) {
  exporting.value = true
  exportError.value = undefined
  sheet.problem.value = undefined
  const loaded = await mapPool(lists, 3, async (list) => ({
    name: list.name,
    current: await load(list),
  }))
  exporting.value = false
  const ready = loaded.flatMap(({ name, current }) => (current ? [{ name, current }] : []))
  if (ready.length < lists.length) {
    exportError.value = 'Não deu para conferir os produtos agora. Nada foi exportado.'
    return
  }
  const [only] = lists.length === 1 ? lists : []
  const fileName = (only && slugify(only.name)) || 'listas-salvas'
  downloadText(`${fileName}.csv`, listsToCsv(ready), 'text/csv;charset=utf-8')
}

async function remove(list: SavedList) {
  try {
    await saved.remove(slug, list)
  } catch {
    errors.value[list.id] = 'Não deu para apagar agora. Tente de novo.'
  }
}

async function use(list: SavedList) {
  busy.value = true
  const loaded = await load(list)
  busy.value = false
  if (!loaded) return
  if (!loaded.drafts.length) {
    errors.value[list.id] = 'Nenhum produto desta lista está à venda agora.'
    return
  }
  joining.value = list
  if (cart.lines.length) asking.value = true
  else await join('adicionar')
}

async function join(mode: JoinMode) {
  const list = joining.value
  const loaded = list && current.value[list.id]
  if (!list || !loaded) return
  cart.addItems(loaded.drafts, mode)
  summary.value = {
    storeSlug: slug,
    title: list.name,
    total: loaded.total,
    items: loaded.drafts.length,
    notes: loaded.missing.length ? [describeMissing(loaded.missing)] : [],
    link: { to: `/${slug}/listas`, label: 'Ver listas salvas' },
  }
  await navigateTo(`/${slug}/carrinho`)
}
</script>

<template>
  <div class="pb-10">
    <header class="page-heading mb-6 flex items-center gap-3">
      <NuxtLink
        :to="fromStore ? `/${slug}` : `/${slug}/carrinho`"
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-surface-muted)]"
        :aria-label="fromStore ? 'Voltar à loja' : 'Voltar ao carrinho'"
        ><ChevronLeftIcon :size="20"
      /></NuxtLink>
      <div>
        <p class="eyebrow">Suas compras</p>
        <h1 class="font-[var(--font-display)] text-2xl font-bold">Listas salvas</h1>
      </div>
    </header>
    <p v-if="importedNames.length" class="mb-4 text-sm font-bold" role="status">
      {{ importedNames.length === 1 ? 'Lista salva' : 'Listas salvas' }} neste aparelho:
      {{ importedNames.join(', ') }}.
    </p>
    <EmptyState
      v-if="saved.hydrated && !saved.lists.length"
      title="Nenhuma lista salva"
      description="No carrinho, toque em “Salvar lista” para usar os mesmos produtos de novo, ou traga uma lista de uma planilha. Os pedidos feitos neste aparelho também aparecem aqui."
      ><NuxtLink :to="`/${slug}`"><UiButton>Ver cardápio</UiButton></NuxtLink></EmptyState
    >
    <p v-else class="mb-4 text-sm text-[var(--color-muted)]">
      Suas listas e seus últimos pedidos ficam só neste aparelho. Esses produtos têm preferência
      quando você monta uma lista nova.
    </p>
    <SpreadsheetBar
      v-if="saved.hydrated"
      class="my-4"
      :total="saved.lists.length"
      :selected="chosen.length"
      :reading="sheet.reading.value"
      :exporting="exporting"
      :error="sheet.problem.value ?? exportError"
      @file="openSheet"
      @export-all="exportLists(saved.lists)"
      @export-selected="exportLists(chosen)"
    />
    <div class="grid gap-3">
      <SavedListCard
        v-for="list in saved.lists"
        :key="list.id"
        :list="list"
        :current="current[list.id]"
        :error="errors[list.id]"
        :busy="busy"
        :selectable="saved.lists.length > 1"
        :selected="selected.has(list.id)"
        @update:selected="toggleSelected(list.id, $event)"
        @export="exportLists([list])"
        @open="load(list)"
        @use="use(list)"
        @remove="remove(list)"
      />
    </div>
    <ImportReviewDialog
      v-model:open="reviewing"
      :imported="sheet.imported.value"
      :lists="saved.named"
      :error="importError"
      @save="saveSheet"
    />
    <JoinCartDialog v-model:open="asking" @choose="join" />
  </div>
</template>

<style scoped>
.page-heading {
  margin-inline: calc(var(--gutter-mobile) * -1);
  padding: var(--space-4) var(--gutter-mobile) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, #fdf9ec, var(--color-surface));
}
</style>
