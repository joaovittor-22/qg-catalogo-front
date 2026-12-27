<script setup lang="ts">
import {
  BookmarkIcon,
  ChevronLeftIcon,
  DownloadIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
} from '@lucide/vue'
import { useCartStore } from '~/features/cart/stores/cart'
import { productQuantity } from '~/features/cart/utils/cart'
import CartItem from '~/features/cart/components/CartItem.vue'
import CartSummary from '~/features/coupons/CartSummary.vue'
import { bestDiscount, cartGoal, describeGoal } from '~/features/coupons/coupons'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'
import SaveListDialog from '~/features/saved-lists/components/SaveListDialog.vue'
import { MAX_SAVED_LISTS } from '~/features/saved-lists/saved-lists'
import { useSavedListsStore } from '~/features/saved-lists/stores/saved-lists'
import ListNotice from '~/features/shopping-list/components/ListNotice.vue'
import type { ListSummary } from '~/features/shopping-list/shopping-list'
import { Motion } from 'motion-v'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const cart = useCartStore()
const saved = useSavedListsStore()
const reducedMotion = usePreferredReducedMotion()
const { data: storeType } = await useFetch(`/api/storefront/${encodeURIComponent(slug)}/type`)
const coupons = computed(() => storeType.value?.coupons ?? [])
const goal = computed(() => cartGoal(coupons.value, storeType.value?.minimum ?? 0, cart.subtotal))
const total = computed(() => cart.subtotal - bestDiscount(coupons.value, cart.subtotal))
// A lista que acabou de ser montada; some ao fechar o aviso ou recarregar.
const listSummary = useState<ListSummary | undefined>('shopping-list-summary', () => undefined)
const builtList = computed(() =>
  listSummary.value?.storeSlug === slug && cart.lines.length ? listSummary.value : undefined,
)
function empty() {
  cart.clear()
  listSummary.value = undefined
}
const saving = ref(false)
const saveError = ref<string>()
const savedName = ref<string>()
function openSave() {
  saveError.value = undefined
  savedName.value = undefined
  saving.value = true
}
function saveList(name: string) {
  const result = saved.save(name, cart.lines)
  if (result === 'saved') {
    savedName.value = name.trim()
    saving.value = false
  } else
    saveError.value =
      result === 'full'
        ? `Você já tem ${MAX_SAVED_LISTS} listas. Apague uma ou use o nome de outra para trocá-la.`
        : 'Não há espaço neste aparelho para salvar a lista.'
}
onMounted(() => {
  cart.setTenant(slug)
  saved.setTenant(slug)
})
useHead({ title: `Seu pedido — ${BRAND}` })
</script>

<template>
  <div class="pb-28">
    <header class="page-heading mb-6 flex items-center gap-3">
      <NuxtLink
        :to="`/${slug}`"
        class="grid size-11 place-items-center rounded-full bg-[var(--color-surface-muted)]"
        aria-label="Voltar ao cardápio"
        ><ChevronLeftIcon :size="20"
      /></NuxtLink>
      <div>
        <p class="eyebrow">Carrinho</p>
        <h1 class="font-[var(--font-display)] text-2xl font-bold">Seu pedido</h1>
      </div>
    </header>
    <EmptyState
      v-if="cart.hydrated && !cart.lines.length"
      title="Sua sacola está vazia"
      description="Escolha algo gostoso para começar."
      ><div class="flex flex-wrap justify-center gap-2">
        <NuxtLink :to="`/${slug}`"
          ><UiButton><ShoppingBagIcon :size="18" />Ver cardápio</UiButton></NuxtLink
        ><NuxtLink v-if="saved.lists.length" :to="`/${slug}/listas`"
          ><UiButton variant="outline"
            ><DownloadIcon :size="18" />Importar lista</UiButton
          ></NuxtLink
        >
      </div></EmptyState
    >
    <div v-else class="space-y-3">
      <ListNotice v-if="builtList" :summary="builtList" @dismiss="listSummary = undefined" />
      <Motion
        v-for="(line, index) in cart.lines"
        :key="line.lineId"
        :initial="reducedMotion === 'reduce' ? false : { opacity: 0, x: -14 }"
        :animate="{ opacity: 1, x: 0 }"
        :transition="
          reducedMotion === 'reduce' ? { duration: 0 } : { delay: Math.min(index, 6) * 0.045 }
        "
      >
        <CartItem
          :line="line"
          :of-product="productQuantity(cart.lines, line.productId)"
          @quantity="cart.setQuantity(line.lineId, $event)"
          @remove="cart.removeItem(line.lineId)"
        />
      </Motion>
    </div>
    <nav v-if="cart.lines.length" class="cart-actions" aria-label="Ações do carrinho">
      <NuxtLink :to="`/${slug}`" class="cart-action"
        ><PlusIcon :size="18" aria-hidden="true" />Adicionar produtos</NuxtLink
      >
      <NuxtLink :to="`/${slug}/listas`" class="cart-action"
        ><DownloadIcon :size="18" aria-hidden="true" />Importar lista</NuxtLink
      >
      <button type="button" class="cart-action" @click="openSave">
        <BookmarkIcon :size="18" aria-hidden="true" />Salvar lista
      </button>
      <ConfirmDialog
        title="Esvaziar o carrinho?"
        description="Todos os produtos saem do seu pedido."
        @confirm="empty"
      >
        <template #trigger>
          <button type="button" class="cart-action text-[var(--color-danger)]">
            <Trash2Icon :size="18" aria-hidden="true" />Esvaziar
          </button>
        </template>
      </ConfirmDialog>
    </nav>
    <p v-if="savedName" class="mt-2 text-sm" role="status">
      Lista “{{ savedName }}” salva.
      <NuxtLink
        :to="`/${slug}/listas`"
        class="font-bold text-[var(--color-primary)] underline underline-offset-4"
        >Ver listas salvas</NuxtLink
      >
    </p>
    <SaveListDialog
      v-model:open="saving"
      :lists="saved.named"
      :error="saveError"
      @save="saveList"
    />
    <div
      v-if="cart.lines.length"
      class="mt-5 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)] p-4"
    >
      <CartSummary :subtotal="cart.subtotal" :coupons="coupons" />
      <p
        v-if="goal && goal.kind !== 'reached'"
        class="mt-2 text-sm font-bold text-[var(--color-primary)]"
        role="status"
        data-testid="meta-da-sacola"
      >
        {{ describeGoal(goal) }}.
      </p>
      <p class="mt-2 text-xs text-[var(--color-muted)]">
        Frete e total serão confirmados pela loja.
      </p>
    </div>
    <ReferenceStoreNotice v-if="cart.lines.length" :type="storeType?.tipo" class="mt-3" />
    <div
      v-if="cart.lines.length"
      class="fixed inset-x-0 bottom-0 z-[var(--z-sticky)] border-t border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-surface),transparent_3%)] p-3 pb-[calc(var(--space-3)+var(--safe-bottom))] backdrop-blur-xl"
    >
      <NuxtLink :to="`/${slug}/checkout`" class="mx-auto block max-w-[var(--content-width)]"
        ><UiButton size="lg" class="w-full">Continuar · <MoneyDisplay :value="total" /></UiButton
      ></NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.cart-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  margin-top: var(--space-4);
}
@media (min-width: 40rem) {
  .cart-actions {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.cart-action {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  padding: 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 700;
}
.page-heading {
  margin-inline: calc(var(--gutter-mobile) * -1);
  padding: var(--space-4) var(--gutter-mobile) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, #fdf9ec, var(--color-surface));
}
</style>
