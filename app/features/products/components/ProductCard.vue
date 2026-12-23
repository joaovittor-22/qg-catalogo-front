<script setup lang="ts">
import { InfoIcon, PlusIcon, UtensilsIcon } from '@lucide/vue'
import type { Product } from '../../storefront/types'
import { animateToCart } from '../../cart/utils/animate-to-cart'

withDefaults(defineProps<{ product: Product; priority?: boolean; priceHint?: boolean }>(), {
  priority: false,
  priceHint: false,
})
const emit = defineEmits<{
  select: [product: Product]
  quickAdd: [product: Product]
  priceHint: [button: HTMLElement]
}>()
const imageFailed = ref(false)

function handleQuickAdd(product: Product, event: MouseEvent) {
  if (product.adicionais?.length) {
    emit('select', product)
    return
  }
  const card = (event.currentTarget as HTMLElement | null)?.closest('.product-card') as HTMLElement
  animateToCart(card)
  emit('quickAdd', product)
}
</script>

<template>
  <article class="product-card">
    <div class="product-image">
      <img
        v-if="product.fotoUrl && !imageFailed"
        :src="product.fotoUrl"
        :alt="product.nome ?? ''"
        width="176"
        height="176"
        :loading="priority ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        decoding="async"
        @error="imageFailed = true"
      />
      <UtensilsIcon v-else :size="28" aria-hidden="true" />
    </div>
    <div class="min-w-0 flex-1 py-1">
      <span v-if="product.categoriaNome" class="product-kicker">{{ product.categoriaNome }}</span>
      <h3 class="line-clamp-2 font-semibold leading-tight">{{ product.nome }}</h3>
      <p v-if="product.descricao" class="mt-1 line-clamp-2 text-xs text-[var(--color-muted)]">
        {{ product.descricao }}
      </p>
      <div class="mt-3 flex items-end justify-between gap-2">
        <div>
          <span
            v-if="product.precoPromocional"
            class="block text-xs text-[var(--color-muted)] line-through"
            ><MoneyDisplay :value="product.preco ?? 0" /></span
          ><span class="flex items-center"
            ><strong><MoneyDisplay :value="product.precoEfetivo ?? product.preco ?? 0" /></strong
            ><button
              v-if="priceHint"
              type="button"
              class="hint-button"
              aria-haspopup="dialog"
              :aria-label="`Sobre o preço de ${product.nome}`"
              @click.stop="$emit('priceHint', $event.currentTarget as HTMLElement)"
            >
              <InfoIcon :size="18" aria-hidden="true" /></button
          ></span>
        </div>
        <button
          class="add-button"
          :aria-label="`Adicionar ${product.nome}`"
          @click.stop="handleQuickAdd(product, $event)"
        >
          <PlusIcon :size="20" aria-hidden="true" />
        </button>
      </div>
    </div>
    <button
      class="product-open"
      :aria-label="`Ver detalhes de ${product.nome}`"
      @click="$emit('select', product)"
    />
  </article>
</template>

<style scoped>
.product-card {
  position: relative;
  display: flex;
  gap: var(--space-3);
  min-height: 9rem;
  cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--color-border), white 22%);
  border-radius: var(--radius-lg);
  background: linear-gradient(150deg, var(--color-surface), #fdfaf0);
  padding: var(--space-3);
  box-shadow: var(--shadow-sm);
  transition:
    transform var(--duration-normal) var(--ease-standard),
    box-shadow var(--duration-normal);
}
.product-card > :not(.product-open) {
  position: relative;
  z-index: 1;
  pointer-events: none;
}
.product-card .add-button,
.product-card .hint-button {
  pointer-events: auto;
}
.product-open {
  position: absolute;
  z-index: 0;
  inset: 0;
  border-radius: inherit;
}
.product-open:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--color-primary), white 35%);
  outline-offset: 3px;
}
.product-card:hover {
  transform: translateY(-3px) rotate(-0.15deg);
  box-shadow: var(--shadow-md);
}
@media (hover: none) {
  .product-card:hover {
    transform: none;
    box-shadow: var(--shadow-sm);
  }
}
.product-image {
  display: grid;
  place-items: center;
  width: 6.75rem;
  aspect-ratio: 1;
  flex: none;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--color-primary), transparent 86%);
  border-radius: var(--radius-md);
  color: var(--color-primary);
  background: radial-gradient(circle at 50% 35%, #f4fbf4, var(--color-secondary));
}
@media (max-width: 359px) {
  .product-image {
    width: 5.5rem;
  }
}
.product-image img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  background: white;
}
/* Alvo de 44px sem empurrar o preço: a margem negativa devolve o espaço. */
.hint-button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-block: -0.75rem;
  margin-left: -0.35rem;
  border-radius: var(--radius-full);
  color: var(--color-muted);
}
.add-button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  border-radius: var(--radius-full);
  color: white;
  background: var(--color-primary);
  box-shadow:
    0 3px 0 var(--color-primary-hover),
    0 8px 18px rgb(21 92 59 / 0.2);
  transition:
    transform var(--duration-fast),
    background var(--duration-fast);
}
.add-button:active {
  transform: translateY(2px) scale(0.92) rotate(-8deg);
  box-shadow: 0 1px 0 var(--color-primary-hover);
}
.product-kicker {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--color-primary);
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
</style>
