<script setup lang="ts">
import { ChevronLeftIcon, ShoppingBagIcon } from '@lucide/vue'
import { useCartStore } from '~/features/cart/stores/cart'
import CartItem from '~/features/cart/components/CartItem.vue'
import CartSummary from '~/features/coupons/CartSummary.vue'
import { bestDiscount, cartGoal, describeGoal } from '~/features/coupons/coupons'
import ReferenceStoreNotice from '~/features/storefront/components/ReferenceStoreNotice.vue'
import { Motion } from 'motion-v'

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const cart = useCartStore()
const reducedMotion = usePreferredReducedMotion()
const { data: storeType } = await useFetch(`/api/storefront/${encodeURIComponent(slug)}/type`)
const coupons = computed(() => storeType.value?.coupons ?? [])
const goal = computed(() => cartGoal(coupons.value, storeType.value?.minimum ?? 0, cart.subtotal))
const total = computed(() => cart.subtotal - bestDiscount(coupons.value, cart.subtotal))
onMounted(() => cart.setTenant(slug))
useHead({ title: 'Seu pedido — Mesa' })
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
      ><NuxtLink :to="`/${slug}`"
        ><UiButton><ShoppingBagIcon :size="18" />Ver cardápio</UiButton></NuxtLink
      ></EmptyState
    >
    <div v-else class="space-y-3">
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
          @quantity="cart.setQuantity(line.lineId, $event)"
          @remove="cart.removeItem(line.lineId)"
        />
      </Motion>
    </div>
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
.page-heading {
  margin-inline: calc(var(--gutter-mobile) * -1);
  padding: var(--space-4) var(--gutter-mobile) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(135deg, #fdf9ec, var(--color-surface));
}
</style>
