<script setup lang="ts">
import { Trash2Icon, UtensilsIcon } from '@lucide/vue'
import type { CartLine } from '../types'
import { lineTotal, priceFor } from '../utils/cart'
import { formatCurrency } from '~/utils/currency'
import { isFractional, priceSuffix } from '../../products/utils/measure'
import { wholesaleFrom, wholesaleMissing } from '../../products/utils/wholesale'
import QuantityStepper from '../../products/components/QuantityStepper.vue'

const props = defineProps<{
  line: CartLine
  /** Quanto há deste produto na sacola, somando as outras linhas dele. */
  ofProduct: number
}>()
defineEmits<{ quantity: [value: number]; remove: [] }>()
const missing = computed(() =>
  props.line.wholesale
    ? wholesaleMissing(props.line.wholesale.minimum, props.ofProduct, props.line.measure)
    : '',
)
const photo = usePhoto()
</script>

<template>
  <article
    class="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
  >
    <div class="flex gap-3">
      <div
        class="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-secondary)] text-[var(--color-primary)]"
      >
        <img
          v-if="line.imageUrl"
          :src="photo(line.imageUrl, 'p')"
          :alt="line.name"
          class="size-full bg-white object-contain"
          width="64"
          height="64"
          loading="lazy"
          decoding="async"
        /><UtensilsIcon v-else :size="22" />
      </div>
      <div class="min-w-0 flex-1">
        <h2 class="break-words font-semibold leading-snug">{{ line.name }}</h2>
        <p v-if="line.additions.length" class="mt-1 break-words text-xs text-[var(--color-muted)]">
          + {{ line.additions.map((item) => item.name).join(', ') }}
        </p>
        <p v-if="line.note" class="mt-1 break-words text-xs text-[var(--color-muted)]">
          “{{ line.note }}”
        </p>
        <p
          v-if="line.wholesale || isFractional(line.measure)"
          class="mt-1 text-xs text-[var(--color-muted)]"
        >
          {{ formatCurrency(priceFor(line, ofProduct)) }}{{ priceSuffix(line.measure) || ' cada' }}
        </p>
        <p
          v-if="line.wholesale"
          class="mt-1 text-xs font-semibold text-[var(--color-success)]"
          data-testid="atacado-da-linha"
        >
          <template v-if="missing"
            >Leve {{ missing }} e pague {{ formatCurrency(line.wholesale.price)
            }}{{ priceSuffix(line.measure) || ' em cada' }}</template
          >
          <template v-else
            >Preço de atacado, {{ wholesaleFrom(line.wholesale.minimum, line.measure) }}</template
          >
        </p>
        <p class="mt-2 font-bold"><MoneyDisplay :value="lineTotal(line, ofProduct)" /></p>
      </div>
      <button
        class="grid size-11 place-items-center rounded-full text-[var(--color-danger)] hover:bg-[color-mix(in_srgb,var(--color-danger),white_92%)]"
        aria-label="Remover item"
        @click="$emit('remove')"
      >
        <Trash2Icon :size="18" />
      </button>
    </div>
    <div class="mt-3 flex justify-end">
      <QuantityStepper
        :model-value="line.quantity"
        :measure="line.measure"
        @update:model-value="$emit('quantity', $event)"
      />
    </div>
  </article>
</template>
