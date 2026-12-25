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

withDefaults(
  defineProps<{
    title: string
    description?: string
    /** Descrição só para leitor de tela: o conteúdo já se explica. */
    hiddenDescription?: boolean
  }>(),
  { description: '', hiddenDescription: false },
)
const open = defineModel<boolean>('open', { default: false })
useBackToClose(open)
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
        <!-- Só para leitor de tela: o nome já aparece no conteúdo. -->
        <DialogTitle as="span" class="sr-only">{{ title }}</DialogTitle>
        <!-- Flutua sobre o conteúdo, sem ocupar altura, e fica no alto ao rolar. -->
        <div class="sticky top-3 z-10 -mr-1 flex h-0 justify-end sm:-mr-3">
          <DialogClose
            class="flex size-11 flex-none items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-secondary)]"
            aria-label="Fechar"
          >
            <XIcon :size="20" aria-hidden="true" />
          </DialogClose>
        </div>
        <DialogDescription
          :class="
            description && !hiddenDescription ? 'text-sm text-[var(--color-muted)]' : 'sr-only'
          "
          >{{ description || 'Detalhes e opções do produto' }}</DialogDescription
        >
        <div class="pt-4 sm:pt-6"><slot /></div>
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
