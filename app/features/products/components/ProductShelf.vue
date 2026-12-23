<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { ChevronRightIcon } from '@lucide/vue'
import type { Product, StoreSection } from '../../storefront/types'
import BannerImage from '../../banners/components/BannerImage.vue'
import ProductCard from './ProductCard.vue'

defineProps<{
  section: StoreSection
  slug: string
  to: RouteLocationRaw
  priority?: boolean
  priceHint?: boolean
}>()
defineEmits<{
  select: [product: Product]
  quickAdd: [product: Product]
  priceHint: [button: HTMLElement]
}>()
const titleId = useId()
</script>

<template>
  <section class="min-w-0" :aria-labelledby="titleId">
    <div class="flex items-center justify-between gap-3">
      <h2
        :id="titleId"
        class="min-w-0 font-[var(--font-display)] text-lg font-extrabold leading-tight tracking-[-.015em]"
      >
        {{ section.titulo }}
      </h2>
      <NuxtLink
        :to="to"
        class="shelf-link"
        aria-current-value="false"
        :aria-label="`Ver todos: ${section.titulo}, ${section.total} ${section.total === 1 ? 'item' : 'itens'}`"
      >
        Ver todos
        <ChevronRightIcon :size="16" aria-hidden="true" />
      </NuxtLink>
    </div>
    <ul class="shelf-row">
      <li v-if="section.capa" class="shelf-cover" data-testid="capa">
        <BannerImage
          :banner="section.capa"
          :slug="slug"
          :width="600"
          :height="900"
          :priority="priority"
        />
      </li>
      <li v-for="(product, index) in section.produtos" :key="product.id">
        <ProductCard
          compact
          :product="product"
          :priority="priority && index === 0"
          :price-hint="priceHint"
          @price-hint="$emit('priceHint', $event)"
          @select="$emit('select', $event)"
          @quick-add="$emit('quickAdd', $event)"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.shelf-link {
  display: inline-flex;
  min-height: 2.75rem;
  flex: none;
  align-items: center;
  gap: 0.15rem;
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  font-size: var(--text-sm);
  font-weight: 750;
}
.shelf-link:hover {
  text-decoration: underline;
}
.shelf-row {
  display: flex;
  gap: var(--space-3);
  margin: 0;
  overflow-x: auto;
  padding: var(--space-1) 0 var(--space-3);
  list-style: none;
  overscroll-behavior-inline: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}
.shelf-row > li {
  width: 10.25rem;
  flex: none;
  scroll-snap-align: start;
}
.shelf-row > .shelf-cover {
  width: 9.75rem;
}
/* Com mouse não há como arrastar a fileira: a barra fica à vista. */
@media (hover: hover) and (pointer: fine) {
  .shelf-row {
    scrollbar-width: thin;
    scrollbar-color: var(--color-border) transparent;
  }
}
</style>
