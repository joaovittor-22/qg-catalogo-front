<script setup lang="ts">
import { MinusIcon, PlusIcon } from '@lucide/vue'
import { formatAmount, isFractional, type Measure } from '../utils/measure'

const value = defineModel<number>({ required: true })
withDefaults(defineProps<{ min?: number; max?: number; measure?: Measure }>(), {
  min: 1,
  max: 99,
  measure: undefined,
})
</script>

<template>
  <div
    class="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]"
  >
    <button
      class="grid size-11 place-items-center"
      aria-label="Diminuir quantidade"
      :disabled="value <= min"
      @click="value = Math.max(min, value - 1)"
    >
      <MinusIcon :size="18" />
    </button>
    <output
      class="whitespace-nowrap text-center font-semibold"
      :class="isFractional(measure) ? 'min-w-14' : 'min-w-8'"
      aria-live="polite"
      >{{ formatAmount(value, measure) }}</output
    >
    <button
      class="grid size-11 place-items-center"
      aria-label="Aumentar quantidade"
      :disabled="value >= max"
      @click="value = Math.min(max, value + 1)"
    >
      <PlusIcon :size="18" />
    </button>
  </div>
</template>
