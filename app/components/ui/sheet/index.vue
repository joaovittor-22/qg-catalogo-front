<script setup lang="ts">
import { XIcon } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'

withDefaults(defineProps<{ title: string; description?: string }>(), { description: '' })
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        class="sheet-overlay fixed inset-0 z-[var(--z-overlay)] bg-[#10281d]/55 backdrop-blur-[2px]"
      />
      <DialogContent
        class="sheet-content fixed inset-x-0 bottom-0 z-[var(--z-modal)] max-h-[92dvh] overflow-y-auto rounded-t-[var(--radius-xl)] border-t border-[var(--color-border)] bg-[var(--color-surface)] p-6 pb-[calc(var(--space-6)+var(--safe-bottom))] shadow-[var(--shadow-lg)] sm:left-auto sm:right-0 sm:top-0 sm:w-[28rem] sm:rounded-none"
      >
        <DialogTitle class="font-[var(--font-display)] text-xl font-bold">{{ title }}</DialogTitle>
        <DialogDescription v-if="description" class="mt-2 text-sm text-[var(--color-muted)]">{{
          description
        }}</DialogDescription>
        <div class="mt-5"><slot /></div>
        <DialogClose
          class="absolute right-3 top-3 flex size-11 items-center justify-center rounded-[var(--radius-full)] hover:bg-[var(--color-surface-muted)]"
          aria-label="Fechar"
        >
          <XIcon :size="20" aria-hidden="true" />
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.sheet-overlay[data-state='open'] {
  animation: fade-in 180ms ease-out;
}
.sheet-content[data-state='open'] {
  animation: sheet-up 380ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
@keyframes sheet-up {
  from {
    opacity: 0;
    transform: translateY(2rem) scale(0.98);
  }
}
</style>
