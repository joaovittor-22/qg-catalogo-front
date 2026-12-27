<script setup lang="ts">
import { CheckIcon, UtensilsIcon } from '@lucide/vue'
import type { CartDraft } from '../../cart/types'
import type { Product } from '../../storefront/types'
import { lineTotal } from '../../cart/utils/cart'
import { formatAmount, isFractional, measureOf, priceSuffix } from '../utils/measure'
import { wholesaleFrom, wholesaleOf } from '../utils/wholesale'
import QuantityStepper from './QuantityStepper.vue'
import { animateToCart } from '../../cart/utils/animate-to-cart'

const props = withDefaults(
  defineProps<{
    product: Product
    /** Quanto deste produto já está na sacola: conta para o atacado. */
    inCart?: number
  }>(),
  { inCart: 0 },
)
const emit = defineEmits<{ add: [draft: CartDraft] }>()
const quantity = ref(1)
const note = ref('')
const selectedIds = ref<number[]>([])
const imageFailed = ref(false)
const selectedAdditions = computed(() =>
  (props.product.adicionais ?? []).filter(
    (item) => item.id !== undefined && selectedIds.value.includes(item.id),
  ),
)
const measure = computed(() => measureOf(props.product))
const price = computed(() => props.product.precoEfetivo ?? props.product.preco ?? 0)
const wholesale = computed(() => wholesaleOf(props.product))
const additions = computed(() =>
  selectedAdditions.value.map((item) => ({
    id: item.id,
    name: item.nome ?? 'Adicional',
    price: item.preco ?? 0,
  })),
)
const total = computed(() =>
  lineTotal(
    {
      unitPrice: price.value,
      wholesale: wholesale.value,
      quantity: quantity.value,
      measure: measure.value,
      additions: additions.value,
    },
    quantity.value + props.inCart,
  ),
)

function toggle(id?: number) {
  if (id === undefined) return
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((value) => value !== id)
    : [...selectedIds.value, id]
}

function add(event?: MouseEvent) {
  if (props.product.id === undefined) return
  const configurator = (event?.currentTarget as HTMLElement | null)?.closest(
    '.product-configurator',
  ) as HTMLElement | null
  animateToCart(configurator)
  emit('add', {
    productId: props.product.id,
    name: props.product.nome ?? 'Produto',
    imageUrl: props.product.fotoUrl,
    unitPrice: price.value,
    wholesale: wholesale.value,
    measure: measure.value,
    quantity: quantity.value,
    additions: additions.value,
    note: note.value.trim(),
    missingPreference: 'reembolsar',
    refundOnly: props.product.soReembolso,
  })
}
const photo = usePhoto()
</script>

<template>
  <div class="product-configurator">
    <div class="product-hero">
      <img
        v-if="product.fotoUrl && !imageFailed"
        :src="photo(product.fotoUrl, 'm')"
        :alt="product.nome ?? ''"
        width="640"
        height="420"
        decoding="async"
        @error="imageFailed = true"
      />
      <UtensilsIcon v-else :size="48" aria-hidden="true" />
    </div>
    <div class="px-1 py-5">
      <p class="text-xs font-bold uppercase tracking-[.14em] text-[var(--color-primary)]">
        {{ product.categoriaNome }}
      </p>
      <h1 class="mt-2 font-[var(--font-display)] text-3xl font-bold leading-tight">
        {{ product.nome }}
      </h1>
      <p v-if="product.descricao" class="mt-3 text-sm text-[var(--color-muted)]">
        {{ product.descricao }}
      </p>
      <dl v-if="wholesale" class="price-pair" data-testid="precos">
        <div>
          <dt class="sr-only">Preço de atacado</dt>
          <dd class="text-xl font-extrabold text-[var(--color-success)]">
            <MoneyDisplay :value="wholesale.price" />{{ priceSuffix(measure) }}
          </dd>
          <dd class="wholesale-pill">{{ wholesaleFrom(wholesale.minimum, measure) }}</dd>
        </div>
        <div>
          <dd class="text-xl font-bold">
            <MoneyDisplay :value="price" />{{ priceSuffix(measure) }}
          </dd>
          <dt class="mt-1 text-xs text-[var(--color-muted)]">
            {{ isFractional(measure) ? 'Preço normal' : 'Preço unitário' }}
          </dt>
        </div>
      </dl>
      <p v-else class="mt-4 text-xl font-bold">
        <MoneyDisplay :value="price" />{{ priceSuffix(measure) }}
      </p>
      <p v-if="isFractional(measure)" class="mt-1 text-sm text-[var(--color-muted)]">
        Você escolhe de {{ formatAmount(1, measure) }} em {{ formatAmount(1, measure) }}.
      </p>
      <p
        v-if="product.soReembolso"
        class="mt-3 text-sm text-[var(--color-muted)]"
        data-testid="so-reembolso"
      >
        Este item não tem substituto: se faltar, é retirado da lista.
      </p>
    </div>
    <fieldset v-if="product.adicionais?.length" class="border-t border-[var(--color-border)] py-5">
      <legend class="font-[var(--font-display)] text-lg font-bold">
        Adicionais
        <span class="font-[var(--font-sans)] text-xs font-normal text-[var(--color-muted)]"
          >Opcional</span
        >
      </legend>
      <button
        v-for="addition in product.adicionais"
        :key="addition.id"
        type="button"
        class="addition-row"
        :aria-pressed="selectedIds.includes(addition.id ?? -1)"
        @click="toggle(addition.id)"
      >
        <span class="addition-check"
          ><CheckIcon v-if="selectedIds.includes(addition.id ?? -1)" :size="15" /></span
        ><span>{{ addition.nome }}</span
        ><MoneyDisplay
          class="ml-auto text-sm text-[var(--color-muted)]"
          :value="addition.preco ?? 0"
        />
      </button>
    </fieldset>
    <label
      v-if="product.aceitaObservacao"
      class="block border-t border-[var(--color-border)] py-5 text-sm font-semibold"
      for="product-note"
      >Alguma observação?<UiTextarea
        id="product-note"
        v-model="note"
        class="mt-2"
        placeholder="Ex.: separar em duas embalagens"
        maxlength="500"
      /><span class="mt-1 block text-right text-xs text-[var(--color-muted)]"
        >{{ note.length }}/500</span
      ></label
    >
    <slot />
    <div class="product-action">
      <QuantityStepper v-model="quantity" :measure="measure" /><UiButton
        class="flex-1 whitespace-nowrap px-3"
        size="lg"
        @click="add($event)"
        >Adicionar · <MoneyDisplay :value="total"
      /></UiButton>
    </div>
  </div>
</template>

<style scoped>
.product-configurator {
  padding-bottom: 0;
}
.product-hero {
  display: grid;
  place-items: center;
  width: calc(100% + 2rem);
  aspect-ratio: 16/10;
  margin: -1rem -1rem 0;
  overflow: hidden;
  color: var(--color-primary);
  border-bottom: 1px solid var(--color-border);
  background:
    radial-gradient(circle at 50% 38%, rgb(255 255 255 / 0.75), transparent 45%),
    linear-gradient(145deg, var(--color-secondary), #f5ecd1);
}
.product-hero img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  background: white;
}
.price-pair {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--space-4);
  margin-top: var(--space-4);
}
.price-pair > div + div {
  border-left: 1px solid var(--color-border);
  padding-left: var(--space-4);
}
.wholesale-pill {
  margin-top: 0.25rem;
  width: fit-content;
  border-radius: var(--radius-full);
  background: var(--color-success);
  padding: 0.15rem 0.6rem;
  color: white;
  font-size: var(--text-xs);
  font-weight: 700;
}
.addition-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 3.5rem;
  margin-top: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  padding: var(--space-2) var(--space-3);
  text-align: left;
  box-shadow: 0 1px 0 rgb(23 38 29 / 0.04);
  transition:
    transform var(--duration-fast),
    border-color var(--duration-fast),
    background var(--duration-fast);
}
.addition-row:hover {
  transform: translateX(2px);
}
.addition-row[aria-pressed='true'] {
  border-color: var(--color-primary);
  background: var(--color-secondary);
}
.addition-check {
  display: grid;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: white;
}
[aria-pressed='true'] .addition-check {
  border-color: var(--color-primary);
  background: var(--color-primary);
}
.product-action {
  position: sticky;
  z-index: 2;
  bottom: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-2);
  border-top: 1px solid var(--color-border);
  background: color-mix(in srgb, var(--color-surface), transparent 2%);
  padding: var(--space-3) var(--space-4) calc(var(--space-3) + var(--safe-bottom));
  margin-inline: -1rem;
  backdrop-filter: blur(12px);
}
@media (min-width: 640px) {
  .product-hero {
    width: calc(100% + 3rem);
    margin: -1.5rem -1.5rem 0;
  }
  .product-action {
    margin-inline: -1.5rem;
  }
}
</style>
