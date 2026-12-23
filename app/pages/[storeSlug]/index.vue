<script setup lang="ts">
import type { CartDraft } from '~/features/cart/types'
import { useCartStore } from '~/features/cart/stores/cart'
import type { CatalogPayload, Product } from '~/features/storefront/types'
import CartBar from '~/features/cart/components/CartBar.vue'
import CategoryRail from '~/features/categories/components/CategoryRail.vue'
import ProductCard from '~/features/products/components/ProductCard.vue'
import ProductConfigurator from '~/features/products/components/ProductConfigurator.vue'
import PriceHintPopover from '~/features/storefront/components/PriceHintPopover.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import StoreHeader from '~/features/storefront/components/StoreHeader.vue'
import { formatNextOpening } from '~/utils/date'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = computed(() => String(route.params.storeSlug))
const cart = useCartStore()
const search = ref('')
const debouncedSearch = ref('')
const selectedCategoryId = ref<number>()
const showingAll = ref(false)
const selectedProduct = ref<Product>()
const sheetOpen = ref(false)
const cartPulse = ref(false)
const cartAnnouncement = ref('')
const priceHint = useTemplateRef('priceHint')

watchDebounced(
  search,
  (value) => {
    debouncedSearch.value = value.trim()
  },
  { debounce: 350, maxWait: 700 },
)

const query = computed(() => ({
  busca: debouncedSearch.value || undefined,
  categoriaId: debouncedSearch.value || showingAll.value ? undefined : selectedCategoryId.value,
  todas: !debouncedSearch.value && showingAll.value ? 'true' : undefined,
}))
const { data, status, error, refresh } = await useFetch<CatalogPayload>(
  () => `/api/storefront/${encodeURIComponent(slug.value)}/catalog`,
  { query },
)
// Loja pública não vende: os preços são só uma referência, e não há horário nem prazo de entrega.
const publicStore = computed(() => data.value?.store.tipo === 'PUBLICA')
// A plataforma desativou a loja: o cardápio está fora do ar (diferente de endereço errado).
const unavailable = computed(
  () =>
    (error.value?.data as { data?: { codigo?: string } } | undefined)?.data?.codigo ===
    'LOJA_INDISPONIVEL',
)

const activeCategoryId = computed(() =>
  showingAll.value ? undefined : (selectedCategoryId.value ?? data.value?.activeCategoryId),
)

onMounted(() => cart.setTenant(slug.value))
useHead(() => ({ title: `${data.value?.store.empresa.nomeFantasia ?? 'Cardápio'} — Mesa` }))

function selectCategory(id?: number) {
  search.value = ''
  debouncedSearch.value = ''
  showingAll.value = id === undefined
  selectedCategoryId.value = id
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}

function openProduct(product: Product) {
  selectedProduct.value = product
  sheetOpen.value = true
}
function quickAdd(product: Product) {
  if (product.id === undefined) return
  addToCart({
    productId: product.id,
    name: product.nome ?? 'Produto',
    imageUrl: product.fotoUrl,
    unitPrice: product.precoEfetivo ?? product.preco ?? 0,
    quantity: 1,
    additions: [],
    note: '',
    missingPreference: 'reembolsar',
    refundOnly: product.soReembolso,
  })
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
  <div v-else-if="data" class="pb-[calc(6.5rem+var(--safe-bottom))]">
    <p class="sr-only" aria-live="polite">{{ cartAnnouncement }}</p>
    <StoreHeader
      :store="data.store.empresa"
      :open="data.store.abertaAgora"
      :next-opening="data.store.proximaAbertura"
      :hide-status="publicStore"
    />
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
    <div
      class="catalog-toolbar sticky top-0 z-[var(--z-sticky)] -mx-[var(--gutter-mobile)] px-[var(--gutter-mobile)] pb-1 pt-3 backdrop-blur-xl sm:-mx-[var(--gutter-desktop)] sm:px-[var(--gutter-desktop)]"
    >
      <SearchInput v-model="search" placeholder="O que você procura hoje?" />
      <CategoryRail
        :categories="data.categories"
        :active-id="activeCategoryId"
        @select="selectCategory"
      />
    </div>
    <section class="pt-6">
      <div class="mb-5 flex items-end justify-between gap-3">
        <div>
          <p class="eyebrow">
            {{
              debouncedSearch
                ? 'Resultados'
                : data.categories.find((item) => item.id === activeCategoryId)?.nome
            }}
          </p>
          <h1
            class="mt-1 font-[var(--font-display)] text-[1.7rem] font-extrabold tracking-[-.025em]"
          >
            {{ debouncedSearch ? `Busca por “${debouncedSearch}”` : 'Escolha seus produtos' }}
          </h1>
        </div>
        <span class="text-xs text-[var(--color-muted)]"
          >{{ data.products.length }} {{ data.products.length === 1 ? 'item' : 'itens' }}</span
        >
      </div>
      <div v-if="data.products.length" class="grid gap-3 sm:grid-cols-2">
        <ProductCard
          v-for="(product, index) in data.products"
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
        ><UiButton variant="outline" @click="search = ''">Limpar busca</UiButton></EmptyState
      >
    </section>
    <PriceHintPopover v-if="publicStore" ref="priceHint" />
    <CartBar
      v-if="cart.itemCount"
      :count="cart.itemCount"
      :total="cart.subtotal"
      :to="`/${slug}/carrinho`"
      :pulse="cartPulse"
    />
    <UiSheet v-model:open="sheetOpen" :title="selectedProduct?.nome ?? 'Produto'">
      <ProductConfigurator v-if="selectedProduct" :product="selectedProduct" @add="addToCart" />
    </UiSheet>
  </div>
</template>

<style scoped>
.catalog-toolbar {
  border-bottom: 1px solid color-mix(in srgb, var(--color-border), transparent 28%);
  background: color-mix(in srgb, var(--color-surface), transparent 5%);
  box-shadow: 0 8px 22px rgb(23 38 29 / 0.035);
}
</style>
