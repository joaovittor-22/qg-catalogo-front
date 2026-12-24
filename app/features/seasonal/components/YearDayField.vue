<script setup lang="ts">
import { MONTH_OPTIONS, daysIn, joinDate, splitDate } from '../seasonal'

/** Dia e mês, sem ano: "12-01". */
defineProps<{ label: string; disabled?: boolean }>()
const model = defineModel<string>({ required: true })
const date = computed(() => splitDate(model.value))
const days = computed(() =>
  Array.from({ length: daysIn(date.value.month) }, (_, index) => ({
    label: String(index + 1),
    value: index + 1,
  })),
)
</script>

<template>
  <fieldset :disabled="disabled">
    <legend class="mb-1 text-sm font-bold">{{ label }}</legend>
    <div class="grid grid-cols-[5.5rem_1fr] gap-2">
      <label
        ><span class="sr-only">{{ label }}: dia</span
        ><UiSelect
          :model-value="date.day"
          :options="days"
          :disabled="disabled"
          @update:model-value="model = joinDate(date.month, Number($event))"
      /></label>
      <label
        ><span class="sr-only">{{ label }}: mês</span
        ><UiSelect
          :model-value="date.month"
          :options="MONTH_OPTIONS"
          :disabled="disabled"
          @update:model-value="model = joinDate(Number($event), date.day)"
      /></label>
    </div>
  </fieldset>
</template>
