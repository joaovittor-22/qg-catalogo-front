<script setup lang="ts">
import { InfoIcon, PlusIcon, UtensilsIcon } from '@lucide/vue'
import type { Product } from '../../storefront/types'
import { formatAmount, isFractional, measureOf, priceSuffix } from '../utils/measure'
import { wholesaleFrom, wholesaleOf } from '../utils/wholesale'
import { animateToCart } from '../../cart/utils/animate-to-cart'

const props = withDefaults(
  defineProps<{
    product: Product
    priority?: boolean
    priceHint?: boolean
    /** Em pé, para as fileiras da página inicial. */
    compact?: boolean
  }>(),
  { priority: false, priceHint: false, compact: false },
)
const emit = defineEmits<{
  select: [product: Product]
  quickAdd: [product: Product]
  priceHint: [button: HTMLElement]
}>()
const imageFailed = ref(false)
const measure = computed(() => measureOf(props.product))
const wholesale = computed(() => wholesaleOf(props.product))

function handleQuickAdd(product: Product, event: MouseEvent) {
  if (product.adicionais?.length) {
    emit('select', product)
    return
  }
  const card = (event.currentTarget as HTMLElement | null)?.closest('.product-card') as HTMLElement
  animateToCart(card)
  emit('quickAdd', product)
}
const photo = usePhoto()
</script>

<template>
  <article class="product-card" :class="{ 'is-compact': compact }">
    <div class="product-image">
      <img
        v-if="product.fotoUrl && !imageFailed"
        :src="photo(product.fotoUrl, 'p')"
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
    <div class="product-info min-w-0 flex-1 py-1">
      <span v-if="product.categoriaNome && !compact" class="product-kicker">{{
        product.categoriaNome
      }}</span>
      <h3 class="line-clamp-2 font-semibold leading-tight">{{ product.nome }}</h3>
      <p
        v-if="product.descricao && !compact"
        class="mt-1 line-clamp-2 text-xs text-[var(--color-muted)]"
      >
        {{ product.descricao }}
      </p>
      <div class="mt-3 flex items-end justify-between gap-2">
        <div v-if="wholesale" data-testid="atacado">
          <span class="block text-xs text-[var(--color-muted)]"
            ><span class="sr-only">Preço unitário: </span
            ><MoneyDisplay :value="product.precoEfetivo ?? product.preco ?? 0" />{{
              priceSuffix(measure)
            }}</span
          ><strong class="block text-[var(--color-success)]"
            ><MoneyDisplay :value="wholesale.price" /><span
              v-if="isFractional(measure)"
              class="text-xs font-semibold"
              >{{ priceSuffix(measure) }}</span
            ></strong
          ><span class="block text-xs text-[var(--color-success)]">{{
            wholesaleFrom(wholesale.minimum, measure)
          }}</span>
        </div>
        <div v-else>
          <span
            v-if="product.precoPromocional"
            class="block text-xs text-[var(--color-muted)] line-through"
            ><MoneyDisplay :value="product.preco ?? 0" /></span
          ><span class="flex items-center"
            ><strong
              ><MoneyDisplay :value="product.precoEfetivo ?? product.preco ?? 0" /><span
                v-if="isFractional(measure)"
                class="text-xs font-semibold"
                >{{ priceSuffix(measure) }}</span
              ></strong
            ><button
              v-if="priceHint"
              type="button"
              class="hint-button"
              aria-haspopup="dialog"
              :aria-label="`Sobre o preço de ${product.nome}`"
              @click.stop="$emit('priceHint', $event.currentTarget as HTMLElement)"
            >
              <InfoIcon :size="18" aria-hidden="true" /></button></span
          ><span
            v-if="isFractional(measure)"
            class="block text-xs text-[var(--color-muted)]"
            data-testid="por-vez"
            >{{ formatAmount(1, measure) }} por vez</span
          >
        </div>
        <button
          class="add-button"
          :aria-label="`Adicionar ${product.nome}`"
          @click.stop="handleQuickAdd(product, $event)"
        >
          <span class="add-icon"
            ><PlusIcon :size="14" :stroke-width="2.75" aria-hidden="true"
          /></span>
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
/* O círculo é pequeno, mas o toque continua com 44px; a margem negativa devolve a sobra. */
.add-button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  margin: -0.4rem;
  border-radius: var(--radius-full);
}
.add-icon {
  display: grid;
  place-items: center;
  width: 1.95rem;
  height: 1.95rem;
  border-radius: var(--radius-full);
  color: white;
  background: var(--color-primary);
  box-shadow:
    0 2px 0 var(--color-primary-hover),
    0 5px 12px rgb(21 92 59 / 0.2);
  transition:
    transform var(--duration-fast),
    background var(--duration-fast);
}
.add-button:active .add-icon {
  transform: translateY(2px) scale(0.92) rotate(-8deg);
  box-shadow: 0 1px 0 var(--color-primary-hover);
}
/* Em pé: a foto em cima e o botão de adicionar no canto dela, para o preço caber inteiro. */
.is-compact {
  flex-direction: column;
  gap: var(--space-1);
  height: 100%;
}
.is-compact .product-image {
  width: 100%;
  flex: none;
}
.is-compact .product-info {
  position: static;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  font-size: var(--text-sm);
}
.is-compact .add-button,
.is-compact .hint-button {
  z-index: 2;
}
.is-compact .add-button {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  margin: 0;
}
.is-compact .hint-button {
  position: relative;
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
