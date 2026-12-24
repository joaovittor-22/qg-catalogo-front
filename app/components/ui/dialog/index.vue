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
      <DialogOverlay class="fixed inset-0 z-[var(--z-overlay)] bg-black/45" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-[var(--z-modal)] w-[min(92vw,30rem)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-xl)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)]"
      >
        <DialogTitle class="pr-9 font-[var(--font-display)] text-xl font-bold">{{
          title
        }}</DialogTitle>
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
