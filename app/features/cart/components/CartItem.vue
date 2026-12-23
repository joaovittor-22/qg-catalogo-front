<script setup lang="ts">
import { Trash2Icon, UtensilsIcon } from '@lucide/vue'
import type { CartLine } from '../types'
import { lineTotal } from '../utils/cart'
import { formatCurrency } from '~/utils/currency'
import { isFractional, priceSuffix } from '../../products/utils/measure'
import QuantityStepper from '../../products/components/QuantityStepper.vue'

defineProps<{ line: CartLine }>()
defineEmits<{ quantity: [value: number]; remove: [] }>()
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
          :src="line.imageUrl"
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
        <p v-if="isFractional(line.measure)" class="mt-1 text-xs text-[var(--color-muted)]">
          {{ formatCurrency(line.unitPrice) }}{{ priceSuffix(line.measure) }}
        </p>
        <p class="mt-2 font-bold"><MoneyDisplay :value="lineTotal(line)" /></p>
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
