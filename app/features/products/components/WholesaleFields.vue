<script setup lang="ts">
import { formatCurrency } from '~/utils/currency'
import { priceSuffix, type Measure } from '../utils/measure'
import { wholesaleFrom } from '../utils/wholesale'

defineProps<{ measure: Measure; error?: string }>()
const price = defineModel<number | undefined>('price')
const minimum = defineModel<number | undefined>('minimum')
const id = useId()
</script>

<template>
  <div>
    <div class="grid grid-cols-2 gap-3">
      <label class="text-sm font-bold"
        >Preço de atacado<UiInput
          v-model="price"
          mask="currency"
          class="mt-1"
          placeholder="Opcional"
          :aria-describedby="`${id}-hint`"
          :aria-invalid="Boolean(error) || undefined"
      /></label>
      <label class="text-sm font-bold"
        >A partir de quantos<UiInput
          :model-value="minimum"
          type="number"
          class="mt-1"
          min="2"
          max="999"
          step="1"
          inputmode="numeric"
          placeholder="Ex.: 3"
          :aria-describedby="`${id}-hint`"
          :aria-invalid="Boolean(error) || undefined"
          @update:model-value="minimum = Number($event) || undefined"
      /></label>
    </div>
    <p
      :id="`${id}-hint`"
      class="mt-1 text-xs"
      :class="error ? 'text-[var(--color-danger)]' : 'text-[var(--color-muted)]'"
      :role="error ? 'alert' : undefined"
    >
      <template v-if="error">{{ error }}</template>
      <template v-else-if="price && minimum"
        >{{ formatCurrency(price) }}{{ priceSuffix(measure) }}
        {{ wholesaleFrom(minimum, measure) }}, para todas as unidades do pedido.</template
      >
      <template v-else>Deixe em branco para vender só pelo preço unitário.</template>
    </p>
  </div>
</template>
