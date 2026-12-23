<script setup lang="ts">
import { ShoppingBagIcon } from '@lucide/vue'
defineProps<{
  count: number
  total: number
  to: string
  pulse?: boolean
  /** Quanto falta para o pedido mínimo ou para o cupom. */
  goal?: string
}>()
</script>

<template>
  <div class="cart-dock" :data-pulse="pulse || undefined">
    <p v-if="goal" class="cart-goal" role="status" data-testid="meta-da-sacola">{{ goal }}</p>
    <NuxtLink :to="to" class="cart-bar" :aria-label="`Ver carrinho com ${count} itens`">
      <span class="cart-count"><ShoppingBagIcon :size="18" aria-hidden="true" />{{ count }}</span>
      <span class="cart-label font-semibold">Ver carrinho</span>
      <MoneyDisplay class="ml-auto shrink-0 font-bold" :value="total" />
    </NuxtLink>
  </div>
</template>

<style scoped>
.cart-dock {
  position: fixed;
  z-index: var(--z-sticky);
  right: 0;
  bottom: 0;
  left: 0;
  padding: var(--space-3) max(var(--gutter-mobile), var(--safe-right))
    calc(var(--space-3) + var(--safe-bottom)) max(var(--gutter-mobile), var(--safe-left));
  pointer-events: none;
}
.cart-bar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: min(100%, calc(var(--content-width) - 2 * var(--gutter-mobile)));
  min-height: 3.75rem;
  margin: auto;
  border: 1px solid rgb(255 255 255 / 0.13);
  border-radius: 1rem;
  color: white;
  background: linear-gradient(135deg, #14271d, #0e3f29);
  padding-inline: var(--space-3);
  box-shadow: var(--shadow-lg);
  pointer-events: auto;
  transition: transform var(--duration-fast) var(--ease-standard);
}
.cart-goal {
  width: min(100%, calc(var(--content-width) - 2 * var(--gutter-mobile)));
  margin: 0 auto calc(var(--space-2) * -1);
  border-radius: 1rem 1rem 0 0;
  color: var(--color-primary);
  background: var(--color-secondary);
  padding: var(--space-2) var(--space-3) calc(var(--space-2) * 2);
  font-size: 0.8rem;
  font-weight: 750;
  text-align: center;
}
.cart-goal + .cart-bar {
  position: relative;
}
.cart-count {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  border-radius: var(--radius-full);
  background: rgb(255 255 255 / 0.12);
  padding: 0.4rem 0.65rem;
}
.cart-bar:hover {
  transform: translateY(-2px);
}
@media (hover: none) {
  .cart-bar:hover {
    transform: none;
  }
}
.cart-dock[data-pulse] .cart-bar {
  animation: cart-pop 0.5s var(--ease-standard);
}
@media (max-width: 359px) {
  .cart-label {
    display: none;
  }
}
</style>
