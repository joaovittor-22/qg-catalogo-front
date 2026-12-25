<script setup lang="ts">
import type { Product, ProductDetails } from '../../storefront/types'
import PriceHintPopover from '../../storefront/components/PriceHintPopover.vue'
import ProductCard from './ProductCard.vue'

/** Abaixo do produto: o que costuma ir junto e o texto da loja sobre ele. */
defineProps<{
  details: ProductDetails
  priceHint?: boolean
  /** O que acabou de entrar na sacola por esta fileira. */
  added?: string
}>()
defineEmits<{ select: [product: Product]; quickAdd: [product: Product] }>()
const titleId = useId()
const hint = useTemplateRef('hint')
</script>

<template>
  <div>
    <section
      v-if="details.pecaTambem?.length"
      class="border-t border-[var(--color-border)] py-5"
      :aria-labelledby="`${titleId}-together`"
      data-testid="peca-tambem"
    >
      <h2
        :id="`${titleId}-together`"
        class="font-[var(--font-display)] text-lg font-extrabold leading-tight"
      >
        Peça também
      </h2>
      <ul class="together-row">
        <li v-for="product in details.pecaTambem" :key="product.id">
          <ProductCard
            compact
            :product="product"
            :price-hint="priceHint"
            @price-hint="hint?.toggle($event)"
            @select="$emit('select', $event)"
            @quick-add="$emit('quickAdd', $event)"
          />
        </li>
      </ul>
      <p class="text-sm font-semibold text-[var(--color-success)]" role="status">
        {{ added ? `${added} adicionado ao carrinho.` : '' }}
      </p>
      <PriceHintPopover v-if="priceHint" ref="hint" />
    </section>
    <section
      v-if="details.informacoes"
      class="border-t border-[var(--color-border)] py-5"
      :aria-labelledby="`${titleId}-about`"
      data-testid="sobre-o-produto"
    >
      <h2
        :id="`${titleId}-about`"
        class="font-[var(--font-display)] text-lg font-extrabold leading-tight"
      >
        Sobre o produto
      </h2>
      <p class="mt-2 whitespace-pre-line break-words text-sm leading-relaxed">
        {{ details.informacoes }}
      </p>
    </section>
  </div>
</template>

<style scoped>
.together-row {
  display: flex;
  gap: var(--space-3);
  margin: 0;
  overflow-x: auto;
  padding: var(--space-3) 0 var(--space-3);
  list-style: none;
  overscroll-behavior-inline: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}
.together-row > li {
  width: 9.5rem;
  flex: none;
  scroll-snap-align: start;
}
/* Com mouse não há como arrastar a fileira: a barra fica à vista. */
@media (hover: hover) and (pointer: fine) {
  .together-row {
    scrollbar-width: thin;
    scrollbar-color: var(--color-border) transparent;
  }
}
</style>
