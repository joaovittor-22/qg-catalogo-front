<script setup lang="ts">
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui'
defineProps<{ text: string }>()
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <TooltipRoot>
      <TooltipTrigger as-child><slot /></TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          class="z-[var(--z-toast)] rounded-[var(--radius-sm)] bg-[var(--color-foreground)] px-3 py-2 text-sm text-white shadow-[var(--shadow-md)]"
          :side-offset="6"
        >
          {{ text }}
          <TooltipArrow class="fill-[var(--color-foreground)]" />
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
