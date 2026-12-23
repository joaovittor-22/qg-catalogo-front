<script setup lang="ts">
import {
  MAX_STEP,
  SALE_UNIT_OPTIONS,
  defaultStep,
  describeStep,
  stepUnit,
  type SaleUnit,
} from '../utils/measure'

defineProps<{ price: number; error?: string }>()
const unit = defineModel<SaleUnit>('unit', { required: true })
const step = defineModel<number | undefined>('step')
const id = useId()

function changeUnit(value: string | number | undefined) {
  // unit.value só muda quando o formulário responde: a conta usa o valor escolhido.
  const chosen = value as SaleUnit
  unit.value = chosen
  step.value = defaultStep(chosen)
}
</script>

<template>
  <div>
    <div class="grid grid-cols-2 gap-3">
      <label class="text-sm font-bold"
        >O preço é por<UiSelect
          class="mt-1"
          :model-value="unit"
          :options="SALE_UNIT_OPTIONS"
          @update:model-value="changeUnit"
      /></label>
      <label v-if="unit !== 'UNIDADE'" class="text-sm font-bold"
        >Entra por vez ({{ stepUnit(unit) }})<UiInput
          :model-value="step"
          type="number"
          class="mt-1"
          min="1"
          :max="MAX_STEP"
          step="1"
          inputmode="numeric"
          :aria-describedby="`${id}-hint`"
          :aria-invalid="Boolean(error) || undefined"
          @update:model-value="step = Number($event) || undefined"
      /></label>
    </div>
    <p
      v-if="unit !== 'UNIDADE'"
      :id="`${id}-hint`"
      class="mt-1 text-xs"
      :class="error ? 'text-[var(--color-danger)]' : 'text-[var(--color-muted)]'"
      :role="error ? 'alert' : undefined"
    >
      {{ error || (step ? describeStep(price, { unit, step }) : 'Informe a quantidade.') }}
    </p>
  </div>
</template>
