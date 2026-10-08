<script setup lang="ts">
import { MinusIcon, PlusIcon } from '@lucide/vue'
const value = defineModel<number>({ required: true })
withDefaults(defineProps<{ min?: number; max?: number }>(), { min: 1, max: 99 })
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
    <output class="min-w-8 text-center font-semibold" aria-live="polite">{{ value }}</output>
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
