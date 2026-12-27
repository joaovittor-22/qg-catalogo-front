<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import { useCartStore } from '~/features/cart/stores/cart'
import type { JoinMode } from '~/features/cart/types'
import JoinCartDialog from '~/features/cart/components/JoinCartDialog.vue'
import SavedListCard from '~/features/saved-lists/components/SavedListCard.vue'
import {
  describeMissing,
  refreshList,
  type CurrentList,
  type SavedList,
} from '~/features/saved-lists/saved-lists'
import { useSavedListsStore } from '~/features/saved-lists/stores/saved-lists'
import type { ListSummary } from '~/features/shopping-list/shopping-list'
import type { Product } from '~/features/storefront/types'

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
onMounted(() => {
  cart.setTenant(slug)
  saved.setTenant(slug)
})
useHead({ title: `Listas salvas — ${BRAND}` })

/** Preço e venda de hoje: o que está guardado no aparelho pode ser antigo. */
async function load(list: SavedList): Promise<CurrentList | undefined> {
  const known = current.value[list.id]
  if (known) return known
  const { [list.id]: _, ...others } = errors.value
  errors.value = others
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
        :to="`/${slug}/carrinho`"
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-surface-muted)]"
        aria-label="Voltar ao carrinho"
        ><ChevronLeftIcon :size="20"
      /></NuxtLink>
      <div>
        <p class="eyebrow">Suas compras</p>
        <h1 class="font-[var(--font-display)] text-2xl font-bold">Listas salvas</h1>
      </div>
    </header>
    <EmptyState
      v-if="saved.hydrated && !saved.lists.length"
      title="Nenhuma lista salva"
      description="No carrinho, toque em “Salvar lista” para usar os mesmos produtos de novo. Os pedidos feitos neste aparelho também aparecem aqui."
      ><NuxtLink :to="`/${slug}`"><UiButton>Ver cardápio</UiButton></NuxtLink></EmptyState
    >
    <template v-else>
      <p class="mb-4 text-sm text-[var(--color-muted)]">
        Suas listas e seus últimos pedidos ficam só neste aparelho. Esses produtos têm preferência
        quando você monta uma lista nova.
      </p>
      <div class="grid gap-3">
        <SavedListCard
          v-for="list in saved.lists"
          :key="list.id"
          :list="list"
          :current="current[list.id]"
          :error="errors[list.id]"
          :busy="busy"
          @open="load(list)"
          @use="use(list)"
          @remove="remove(list)"
        />
      </div>
    </template>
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
