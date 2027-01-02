<script setup lang="ts">
import { ChevronLeftIcon } from '@lucide/vue'
import type { CartDraft } from '~/features/cart/types'
import { useCartStore } from '~/features/cart/stores/cart'
import { draftOf, productQuantity } from '~/features/cart/utils/cart'
import type { LocationQuery } from 'vue-router'
import type { CatalogPayload, Product, StoreSection } from '~/features/storefront/types'
import BannerCarousel from '~/features/banners/components/BannerCarousel.vue'
import { bestDiscount, cartGoal, describeGoal } from '~/features/coupons/coupons'
import CouponStrip from '~/features/coupons/CouponStrip.vue'
import SectionIcons from '~/features/sections/components/SectionIcons.vue'
import CartBar from '~/features/cart/components/CartBar.vue'
import CategoryRail from '~/features/categories/components/CategoryRail.vue'
import ProductCard from '~/features/products/components/ProductCard.vue'
import ProductShelf from '~/features/products/components/ProductShelf.vue'
import ProductConfigurator from '~/features/products/components/ProductConfigurator.vue'
import ProductDetails from '~/features/products/components/ProductDetails.vue'
import { useProductDetails } from '~/features/products/composables/useProductDetails'
import ListShortcut from '~/features/shopping-list/components/ListShortcut.vue'
import PriceHintPopover from '~/features/storefront/components/PriceHintPopover.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import StoreHeader from '~/features/storefront/components/StoreHeader.vue'
import { isListed, storeData, storeSeo, whatAndWhere } from '~/features/storefront/seo'
import StoreMenu from '~/features/store-menu/components/StoreMenu.vue'
import StoreSearch from '~/features/storefront/components/StoreSearch.vue'
import { reportUsage } from '~/features/usage/usage'
import { useViewedProducts } from '~/features/viewed-products/composables/useViewedProducts'
import { formatNextOpening } from '~/utils/date'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const router = useRouter()
const slug = computed(() => String(route.params.storeSlug))
const cart = useCartStore()
// O banner de busca abre a loja com `?busca=`; o que a pessoa digita não vai para o endereço.
const linkedSearch = computed(() =>
  typeof route.query.busca === 'string' ? route.query.busca.trim().slice(0, 100) : '',
)
const search = ref(linkedSearch.value)
const submittedSearch = ref(linkedSearch.value)
const viewed = useViewedProducts(slug.value)
/** A categoria ou seção de onde a pessoa começou a buscar. */
const searchedFrom = ref<{ query: LocationQuery; title?: string }>()
// No endereço, para o "voltar" do navegador sair da categoria e não da loja.
const selectedCategoryId = computed(() => Number(route.query.categoria) || undefined)
const selectedSectionId = computed(() =>
  typeof route.query.secao === 'string' ? route.query.secao : undefined,
)
// Um tipo dentro da categoria ("cervejas"), ou "todos" para a categoria inteira em lista.
const selectedGroupId = computed(() =>
  typeof route.query.grupo === 'string' ? route.query.grupo : undefined,
)
const selectedProduct = ref<Product>()
const sheetOpen = ref(false)
const details = useProductDetails(slug, () => selectedProduct.value?.id)
const addedTogether = ref<string>()
const configurator = useTemplateRef<InstanceType<typeof ProductConfigurator>>('configurator')
const cartPulse = ref(false)
const cartAnnouncement = ref('')
const priceHint = useTemplateRef('priceHint')
const storeMenu = useTemplateRef('storeMenu')

// A loja inteira só é procurada no Enter; apagar o texto termina a busca.
watch(search, (value) => {
  if (!value.trim()) submittedSearch.value = ''
})
watch(linkedSearch, (value) => {
  search.value = value
  submittedSearch.value = value
})
watch(submittedSearch, (value) => {
  // A pessoa trocou a busca do banner: o endereço antigo não vale mais.
  if (linkedSearch.value && linkedSearch.value !== value)
    void navigateTo({ query: value ? { busca: value } : {} }, { replace: true })
  // A busca é na loja inteira: a categoria ou seção aberta sai da seleção e volta quando a busca
  // termina, apagando o texto ou pelo "voltar" do navegador.
  else if (value && (selectedCategoryId.value || selectedSectionId.value)) {
    searchedFrom.value = { query: route.query, title: listOrigin.value }
    void navigateTo({ query: {} })
  } else if (!value && searchedFrom.value) {
    searchedFrom.value = undefined
    router.back()
  }
})
watch([selectedCategoryId, selectedSectionId], ([category, section]) => {
  if (!category && !section) return
  searchedFrom.value = undefined
  clearSearch()
})

const query = computed(() => ({
  busca: submittedSearch.value || undefined,
  categoriaId: submittedSearch.value ? undefined : selectedCategoryId.value,
  secao: submittedSearch.value ? undefined : selectedSectionId.value,
  grupo: submittedSearch.value ? undefined : selectedGroupId.value,
}))
const { data, status, error, refresh } = await useFetch<CatalogPayload>(
  () => `/api/storefront/${encodeURIComponent(slug.value)}/catalog`,
  { query },
)
useErrorStatus(error)
// Loja pública não vende: os preços são só uma referência, e não há horário nem prazo de entrega.
const publicStore = computed(() => data.value?.store.tipo === 'PUBLICA')
// A plataforma desativou a loja: o cardápio está fora do ar (diferente de endereço errado).
const unavailable = computed(
  () =>
    (error.value?.data as { data?: { codigo?: string } } | undefined)?.data?.codigo ===
    'LOJA_INDISPONIVEL',
)

// Só vale para a busca que está na tela: enquanto a próxima carrega, os dados são da anterior.
const correctedSearch = computed(() =>
  data.value?.search === submittedSearch.value ? data.value?.correctedSearch : undefined,
)

// Espera a pessoa parar: quem corrige a busca logo em seguida conta uma vez só.
let reportedSearch: string | undefined
watchDebounced(
  data,
  (current) => {
    const term = current?.search
    if (!current || term === reportedSearch) return
    reportedSearch = term
    if (term) reportUsage(slug.value, { evento: 'BUSCA', termo: term, resultados: current.total })
  },
  { debounce: 1500, immediate: true },
)

const activeCategory = computed(() =>
  data.value?.categories.find((category) => category.id === selectedCategoryId.value),
)
const listOrigin = computed(() =>
  selectedSectionId.value ? data.value?.sectionTitle : activeCategory.value?.nome,
)
const listTitle = computed(() => {
  if (submittedSearch.value) return 'Resultados'
  if (selectedSectionId.value) return listOrigin.value
  return listOrigin.value ?? (data.value?.sections.length ? 'Início' : 'Todos os produtos')
})

const heading = computed(() => {
  if (submittedSearch.value) return `Busca por “${correctedSearch.value ?? submittedSearch.value}”`
  if (selectedGroupId.value) return data.value?.groupTitle ?? 'Todos os produtos'
  return 'Escolha seus produtos'
})

// A lista chega por partes: a primeira com a página, as outras no "Ver mais".
const moreProducts = ref<Product[]>([])
const loadingMore = ref(false)
const loadMoreFailed = ref(false)
const productList = useTemplateRef<HTMLElement>('productList')
const products = computed(() => [...(data.value?.products ?? []), ...moreProducts.value])
watch(data, () => {
  moreProducts.value = []
  loadMoreFailed.value = false
})

async function loadMore() {
  const current = data.value
  const shown = products.value.length
  loadingMore.value = true
  loadMoreFailed.value = false
  try {
    const page = await $fetch<Pick<CatalogPayload, 'products' | 'total'>>(
      `/api/storefront/${encodeURIComponent(slug.value)}/products`,
      { query: { ...query.value, pular: shown } },
    )
    if (data.value !== current) return // trocou de categoria enquanto carregava
    const known = new Set(products.value.map((product) => product.id))
    moreProducts.value.push(...page.products.filter((product) => !known.has(product.id)))
    await nextTick()
    // Quem usa teclado ou leitor de tela segue do primeiro produto novo.
    productList.value?.children[shown]
      ?.querySelector<HTMLElement>('.product-open')
      ?.focus({ preventScroll: true })
  } catch {
    loadMoreFailed.value = true
  } finally {
    loadingMore.value = false
  }
}

const icons = computed(() => (data.value?.sections ?? []).filter((section) => section.icone))
const coupons = computed(() => data.value?.store.cupons ?? [])
const goal = computed(() => {
  const next = cartGoal(coupons.value, data.value?.store.empresa.pedidoMinimo ?? 0, cart.subtotal)
  return next && describeGoal(next)
})

onMounted(() => cart.setTenant(slug.value))
// A tela que abre com a loja, sem categoria, seção nem busca.
const startView = computed(
  () => !submittedSearch.value && !selectedCategoryId.value && !selectedSectionId.value,
)
const siteUrl = useSiteUrl()
usePageSeo(() => {
  const path = `/${slug.value}`
  const store = data.value?.store
  if (!store) return { title: `Loja não encontrada — ${BRAND}`, description: '', path }
  const seo = storeSeo(store, startView.value ? undefined : listTitle.value)
  return {
    ...seo,
    path,
    image: store.empresa.logoUrl,
    hidden: !isListed(store),
    data: [storeData(store, siteUrl + path, seo.description)],
  }
})

function clearSearch() {
  search.value = ''
  submittedSearch.value = ''
}
function selectCategory(id?: number) {
  const from = searchedFrom.value?.query
  // A mesma de onde a busca saiu: basta terminar a busca.
  const same = from && !from.secao && !from.grupo && Number(from.categoria) === id
  if (!same) searchedFrom.value = undefined
  clearSearch()
  if (!same)
    void navigateTo({ query: id === undefined ? {} : { categoria: id } }, { replace: !!from })
}
function sectionLink(section: StoreSection) {
  return {
    query: section.categoriaId ? { categoria: section.categoriaId } : { secao: section.id },
  }
}
/** A mesma categoria ou seção; sem grupo, volta para ela separada por tipo. */
function groupLink(id?: string) {
  const { categoria, secao } = route.query
  return { query: { categoria, secao, grupo: id } }
}
// Tela nova começa do alto; o "voltar" do navegador devolve a anterior onde estava.
const view = computed(() =>
  [
    selectedCategoryId.value,
    selectedSectionId.value,
    selectedGroupId.value,
    linkedSearch.value,
  ].join('|'),
)
const scrolls = new Map<string, number>()
let goingBack = false
useEventListener('popstate', () => {
  // Fechar o painel do produto também é um "voltar", mas a tela é a mesma.
  const { pathname, search: address } = window.location
  goingBack = router.resolve(pathname + address).fullPath !== route.fullPath
})
watch(view, (_, left) => scrolls.set(left, window.scrollY), { flush: 'sync' })
watch(view, async (opened) => {
  const saved = goingBack ? scrolls.get(opened) : undefined
  goingBack = false
  if (saved !== undefined) {
    await until(status).not.toBe('pending')
    await nextTick()
    window.scrollTo({ top: saved })
    return
  }
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
})

function openProduct(product: Product) {
  selectedProduct.value = product
  viewed.remember(product)
  addedTogether.value = undefined
  sheetOpen.value = true
  if (product.id !== undefined)
    reportUsage(slug.value, { evento: 'PRODUTO', produtoIds: [product.id] })
}
/** Da fileira "Peça também": o painel troca de produto e volta para o alto. */
async function switchProduct(product: Product) {
  openProduct(product)
  await nextTick()
  configurator.value?.$el.closest('[role="dialog"]')?.scrollTo({ top: 0 })
}
/** Também da fileira: a pessoa ainda está escolhendo o produto aberto, e o painel continua. */
async function addTogether(product: Product) {
  cart.addItem(draftOf(product))
  viewed.remember(product)
  addedTogether.value = undefined
  await nextTick()
  addedTogether.value = product.nome
}
function quickAdd(product: Product) {
  if (product.id === undefined) return
  viewed.remember(product)
  addToCart(draftOf(product))
}
function addToCart(draft: CartDraft) {
  cart.addItem(draft)
  cartAnnouncement.value = `${draft.name} adicionado ao carrinho.`
  sheetOpen.value = false
  cartPulse.value = true
  window.setTimeout(() => {
    cartPulse.value = false
  }, 550)
}
</script>

<template>
  <StorefrontSkeleton v-if="status === 'pending' && !data" />
  <ErrorState
    v-else-if="error && unavailable"
    title="Esta loja está indisponível no momento"
    description="O cardápio está fora do ar. Tente mais tarde ou fale com a loja."
    data-testid="loja-indisponivel"
    @retry="refresh"
  />
  <ErrorState
    v-else-if="error"
    title="Não encontramos esta loja"
    description="Confira o endereço ou tente novamente."
    @retry="refresh"
  />
  <div v-else-if="data" class="pb-[calc(8.5rem+var(--safe-bottom))]">
    <p class="sr-only" aria-live="polite">{{ cartAnnouncement }}</p>
    <StoreHeader
      :store="data.store.empresa"
      :open="data.store.abertaAgora"
      :next-opening="data.store.proximaAbertura"
      :hide-status="publicStore"
      :rating="data.store.avaliacoes"
      :main-title="startView"
      :about="whatAndWhere(data.store)"
      @ratings="storeMenu?.openRatings()"
    >
      <template #menu>
        <StoreMenu
          ref="storeMenu"
          :slug="slug"
          :store="data.store.empresa"
          :open="data.store.abertaAgora"
          :payments="data.payments"
          :public-store="publicStore"
          :receives-ratings="data.store.recebeAvaliacoes"
        />
      </template>
      <ListShortcut v-if="data.buildsList" :to="`/${slug}/lista`" />
    </StoreHeader>
    <p
      v-if="!data.store.abertaAgora"
      role="status"
      class="mt-4 rounded-[var(--radius-md)] bg-[color-mix(in_srgb,var(--color-warning),white_90%)] p-3 text-sm"
      data-testid="loja-fechada"
    >
      {{
        data.store.proximaAbertura
          ? `A loja está fechada e abre ${formatNextOpening(data.store.proximaAbertura)}.`
          : 'A loja está fechada no momento.'
      }}
      Você pode ver o cardápio, mas os pedidos só são aceitos com a loja aberta.
    </p>
    <CouponStrip v-if="coupons.length" :coupons="coupons" />
    <div
      class="catalog-toolbar sticky top-0 z-[var(--z-sticky)] -mx-[var(--gutter-mobile)] px-[var(--gutter-mobile)] pb-1 pt-3 backdrop-blur-xl sm:-mx-[var(--gutter-desktop)] sm:px-[var(--gutter-desktop)]"
    >
      <StoreSearch
        v-model="search"
        :viewed="viewed.products.value"
        :submitted="submittedSearch"
        :busy="status === 'pending' && !!submittedSearch"
        @search="submittedSearch = $event"
        @select="openProduct"
        @focus="viewed.load"
      />
      <CategoryRail
        v-if="!icons.length"
        :categories="data.categories"
        :active-id="selectedSectionId ? null : selectedCategoryId"
        @select="selectCategory"
      />
    </div>
    <SectionIcons v-if="icons.length" class="pt-4" :sections="icons" :link="sectionLink" />
    <BannerCarousel
      v-if="data.banners.length"
      class="mt-5"
      :banners="data.banners"
      :slug="slug"
      priority
    />
    <section
      class="pt-6 transition-opacity motion-reduce:transition-none"
      :class="{ 'opacity-60': status === 'pending' && submittedSearch }"
      :aria-busy="status === 'pending'"
    >
      <div class="mb-5 flex items-end justify-between gap-3">
        <div>
          <NuxtLink
            v-if="selectedGroupId && !submittedSearch"
            :to="groupLink()"
            class="group-back eyebrow"
            :aria-label="`Voltar para ${listTitle}`"
          >
            <ChevronLeftIcon :size="16" aria-hidden="true" />{{ listTitle }}
          </NuxtLink>
          <button
            v-else-if="searchedFrom && submittedSearch"
            type="button"
            class="group-back eyebrow"
            @click="clearSearch"
          >
            <ChevronLeftIcon :size="16" aria-hidden="true" />Voltar para
            {{ searchedFrom.title ?? 'a seção' }}
          </button>
          <p v-else class="eyebrow">
            {{ listTitle }}
          </p>
          <component
            :is="startView ? 'h2' : 'h1'"
            class="mt-1 font-[var(--font-display)] text-[1.7rem] font-extrabold tracking-[-.025em]"
          >
            {{ heading }}
          </component>
          <p
            v-if="correctedSearch"
            class="mt-1 break-words text-sm text-[var(--color-muted)]"
            role="status"
            data-testid="busca-corrigida"
          >
            Não achamos “{{ submittedSearch }}”. Mostrando o mais parecido.
          </p>
        </div>
      </div>
      <div v-if="data.sections.length" class="grid gap-6">
        <template v-for="(section, index) in data.sections" :key="section.id">
          <BannerCarousel
            v-if="section.carrossel?.length"
            :banners="section.carrossel"
            :slug="slug"
          />
          <ProductShelf
            :section="section"
            :slug="slug"
            :to="sectionLink(section)"
            :priority="index === 0"
            :price-hint="publicStore"
            @price-hint="priceHint?.toggle($event)"
            @select="openProduct"
            @quick-add="quickAdd"
          />
        </template>
      </div>
      <div v-else-if="data.groups.length" class="grid gap-6">
        <ProductShelf
          v-for="(group, index) in data.groups"
          :key="group.id"
          :section="group"
          :slug="slug"
          :to="groupLink(group.id)"
          :priority="index === 0"
          :price-hint="publicStore"
          @price-hint="priceHint?.toggle($event)"
          @select="openProduct"
          @quick-add="quickAdd"
        />
        <NuxtLink :to="groupLink('todos')" class="whole-list">Ver tudo em {{ listTitle }}</NuxtLink>
      </div>
      <div v-else-if="products.length" ref="productList" class="grid gap-3 sm:grid-cols-2">
        <ProductCard
          v-for="(product, index) in products"
          :key="product.id"
          :product="product"
          :priority="index === 0"
          :price-hint="publicStore"
          @price-hint="priceHint?.toggle($event)"
          @select="openProduct"
          @quick-add="quickAdd"
        />
      </div>
      <EmptyState v-else title="Nada por aqui" description="Tente outra busca ou categoria."
        ><UiButton variant="outline" @click="selectCategory()"
          >Ver todos os produtos</UiButton
        ></EmptyState
      >
      <div
        v-if="products.length && products.length < data.total"
        class="mt-6 grid justify-items-center gap-3 text-center"
      >
        <p v-if="loadMoreFailed" class="text-sm text-[var(--color-danger)]" role="alert">
          Não deu para carregar o resto. Tente de novo.
        </p>
        <UiButton
          variant="outline"
          class="w-full sm:w-auto"
          :disabled="loadingMore"
          @click="loadMore"
        >
          {{ loadingMore ? 'Carregando…' : 'Ver mais produtos' }}
        </UiButton>
      </div>
    </section>
    <PriceHintPopover v-if="publicStore" ref="priceHint" />
    <CartBar
      v-if="cart.itemCount"
      :count="cart.itemCount"
      :total="cart.subtotal - bestDiscount(coupons, cart.subtotal)"
      :goal="goal"
      :to="`/${slug}/carrinho`"
      :pulse="cartPulse"
    />
    <UiSheet v-model:open="sheetOpen" :title="selectedProduct?.nome ?? 'Produto'">
      <ProductConfigurator
        v-if="selectedProduct"
        :key="selectedProduct.id"
        ref="configurator"
        :product="selectedProduct"
        :in-cart="productQuantity(cart.lines, selectedProduct.id)"
        @add="addToCart"
      >
        <ProductDetails
          v-if="details"
          :details="details"
          :price-hint="publicStore"
          :added="addedTogether"
          @select="switchProduct"
          @quick-add="addTogether"
        />
      </ProductConfigurator>
    </UiSheet>
  </div>
</template>

<style scoped>
.catalog-toolbar {
  border-bottom: 1px solid color-mix(in srgb, var(--color-border), transparent 28%);
  background: color-mix(in srgb, var(--color-surface), transparent 5%);
  box-shadow: 0 8px 22px rgb(23 38 29 / 0.035);
}
.group-back {
  display: inline-flex;
  margin: -0.75rem 0 -0.5rem -0.3rem;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.15rem;
}
.group-back:hover {
  text-decoration: underline;
}
.whole-list {
  display: grid;
  min-height: 2.75rem;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-sm);
  font-weight: 750;
}
.whole-list:hover {
  border-color: var(--color-primary);
}
</style>
