<script setup lang="ts">
import { CheckIcon } from '@lucide/vue'
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <CheckboxRoot
    v-model="model"
    class="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] data-[state=checked]:border-[var(--color-primary)] data-[state=checked]:bg-[var(--color-primary)] data-[state=checked]:text-white"
  >
    <CheckboxIndicator><CheckIcon :size="18" aria-hidden="true" /></CheckboxIndicator>
  </CheckboxRoot>
</template>
