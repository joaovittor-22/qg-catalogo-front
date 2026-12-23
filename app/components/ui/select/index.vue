<script setup lang="ts">
import { CheckIcon, ChevronDownIcon } from '@lucide/vue'
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui'

defineProps<{
  options: Array<{ label: string; value: string | number }>
  placeholder?: string
  disabled?: boolean
}>()
const model = defineModel<string | number>()

/** A lista põe uma folha de estilo na página; com o nonce, a política de conteúdo a aceita. */
const nonce = import.meta.client
  ? document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce || undefined
  : undefined
</script>

<template>
  <SelectRoot v-model="model" :disabled="disabled">
    <SelectTrigger
      class="flex min-h-11 w-full items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
    >
      <SelectValue :placeholder="placeholder ?? 'Selecione'" />
      <SelectIcon><ChevronDownIcon :size="18" aria-hidden="true" /></SelectIcon>
    </SelectTrigger>
    <SelectPortal>
      <SelectContent
        position="popper"
        class="z-[var(--z-dropdown)] max-h-[min(20rem,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-md)]"
      >
        <SelectViewport :nonce="nonce" class="max-h-[inherit] overflow-y-auto">
          <SelectItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            class="relative flex min-h-11 cursor-default items-center rounded-[var(--radius-sm)] px-9 outline-none data-[highlighted]:bg-[var(--color-surface-muted)]"
          >
            <SelectItemIndicator class="absolute left-3"
              ><CheckIcon :size="16"
            /></SelectItemIndicator>
            <SelectItemText>{{ option.label }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
