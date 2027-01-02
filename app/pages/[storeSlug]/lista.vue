<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import JoinCartDialog from '~/features/cart/components/JoinCartDialog.vue'
import { useCartStore } from '~/features/cart/stores/cart'
import type { JoinMode } from '~/features/cart/types'
import { useSavedListsStore } from '~/features/saved-lists/stores/saved-lists'
import ShoppingListForm from '~/features/shopping-list/components/ShoppingListForm.vue'
import {
  defaultListForm,
  summarizeList,
  toCartDrafts,
  toListRequest,
  type BuiltList,
  type ListSummary,
} from '~/features/shopping-list/shopping-list'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const cart = useCartStore()
const saved = useSavedListsStore()
const {
  data: store,
  error: storeError,
  refresh,
} = await useFetch(`/api/storefront/${encodeURIComponent(slug)}/type`)
useErrorStatus(storeError)
// Fica entre as páginas: "Mudar as respostas", no carrinho, volta com o formulário preenchido.
const form = useState('shopping-list-form', defaultListForm)
const summary = useState<ListSummary | undefined>('shopping-list-summary', () => undefined)
const asking = ref(false)
const busy = ref(false)
const failure = ref<string>()
onMounted(() => {
  cart.setTenant(slug)
  saved.setTenant(slug)
})
const siteUrl = useSiteUrl()
usePageSeo(() => {
  const path = `/${slug}/lista`
  const title = `Lista de compras inteligente — ${store.value?.name ?? BRAND}`
  const description =
    'Diga para quantas pessoas e por quanto tempo, e a lista de compras do mercado sai pronta, com quantidades e preços. Você ajusta e envia pelo WhatsApp. Grátis.'
  return {
    title,
    description,
    path,
    image: store.value?.logoUrl,
    // Na loja que vende, quem busca o nome dela deve cair no cardápio, e não aqui.
    hidden: store.value?.tipo !== 'PUBLICA',
    data: [
      {
        '@type': 'WebApplication',
        name: 'Lista de compras inteligente',
        url: siteUrl + path,
        description,
        applicationCategory: 'ShoppingApplication',
        operatingSystem: 'Web',
        inLanguage: 'pt-BR',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'BRL' },
      },
    ],
  }
})

function submit() {
  failure.value = undefined
  if (cart.lines.length) asking.value = true
  else void build('adicionar')
}

async function build(mode: JoinMode) {
  busy.value = true
  try {
    const list = await $fetch<BuiltList>(`/api/storefront/${encodeURIComponent(slug)}/list`, {
      method: 'POST',
      body: toListRequest(form.value, saved.known),
    })
    const drafts = toCartDrafts(list)
    if (!drafts.length) {
      failure.value = list.ficouDeFora?.length
        ? 'Nada coube nesse orçamento. Aumente o valor ou deixe sem limite.'
        : 'A loja não tem produtos para essas escolhas. Marque mais categorias.'
      return
    }
    cart.addItems(drafts, mode)
    summary.value = summarizeList(slug, form.value, list)
    await navigateTo(`/${slug}/carrinho`)
  } catch (error) {
    const data = (error as { data?: { data?: { message?: string } } }).data
    failure.value = data?.data?.message ?? 'Não deu para montar a lista agora. Tente de novo.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="pb-10">
    <header class="page-heading mb-6 flex items-center gap-3">
      <NuxtLink
        :to="`/${slug}`"
        class="grid size-11 flex-none place-items-center rounded-full bg-[var(--color-surface-muted)]"
        aria-label="Voltar ao cardápio"
        ><ChevronLeftIcon :size="20"
      /></NuxtLink>
      <div>
        <p class="eyebrow">Monte a sua</p>
        <h1 class="font-[var(--font-display)] text-2xl font-bold">Lista inteligente</h1>
      </div>
    </header>
    <ErrorState
      v-if="storeError"
      title="Não encontramos esta loja"
      description="Confira o endereço ou tente novamente."
      @retry="refresh"
    />
    <template v-else>
      <ShoppingListForm
        v-model="form"
        :store-slug="slug"
        :busy="busy"
        :error="failure"
        :has-known="saved.known.length > 0"
        @submit="submit"
      />
      <ReferenceStoreNotice :type="store?.tipo" class="mt-5" />
    </template>
    <JoinCartDialog v-model:open="asking" @choose="build" />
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
