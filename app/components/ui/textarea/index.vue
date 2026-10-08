<script setup lang="ts">
import { cn } from '~/utils/cn'

const model = defineModel<string>()
const props = withDefaults(defineProps<{ id?: string; placeholder?: string; class?: string }>(), {
  id: undefined,
  placeholder: '',
  class: '',
})
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    :placeholder="placeholder"
    :class="
      cn(
        'min-h-24 w-full resize-y rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-base leading-normal',
        props.class,
      )
    "
  />
</template>
