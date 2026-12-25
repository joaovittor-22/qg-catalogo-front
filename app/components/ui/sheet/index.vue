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
        class="sheet-content fixed inset-x-0 bottom-0 z-[var(--z-modal)] max-h-[min(92dvh,52rem)] overflow-y-auto overscroll-contain rounded-t-[var(--radius-xl)] border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 shadow-[var(--shadow-lg)] sm:inset-y-0 sm:left-auto sm:right-0 sm:h-dvh sm:max-h-none sm:w-[28rem] sm:rounded-none sm:px-6"
      >
        <!-- Fica no alto ao rolar; o título quebra a linha antes do botão, por maior que seja. -->
        <div
          class="sticky top-0 z-10 -mx-4 flex items-start gap-2 bg-[var(--color-surface)] py-3 pl-4 pr-3 sm:-mx-6 sm:pl-6"
        >
          <DialogTitle
            class="min-w-0 flex-1 break-words py-2 font-[var(--font-display)] text-xl font-bold leading-7"
            >{{ title }}</DialogTitle
          >
          <DialogClose
            class="flex size-11 flex-none items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-surface-muted)] hover:bg-[var(--color-secondary)]"
            aria-label="Fechar"
          >
            <XIcon :size="20" aria-hidden="true" />
          </DialogClose>
        </div>
        <DialogDescription :class="description ? 'text-sm text-[var(--color-muted)]' : 'sr-only'">{{
          description || 'Detalhes e opções do produto'
        }}</DialogDescription>
        <div class="mt-2"><slot /></div>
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
