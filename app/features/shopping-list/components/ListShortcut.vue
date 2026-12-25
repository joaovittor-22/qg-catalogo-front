<script setup lang="ts">
import { ChevronRightIcon, InfoIcon } from '@lucide/vue'
import { PopoverArrow, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import ListPencilIcon from './ListPencilIcon.vue'

defineProps<{ to: string }>()
</script>

<template>
  <div class="-my-2 flex items-center">
    <NuxtLink :to="to" class="shortcut" data-testid="lista-inteligente">
      <span
        ><ListPencilIcon :size="16" class="flex-none" aria-hidden="true" />Lista
        inteligente<ChevronRightIcon :size="14" class="-mx-0.5" aria-hidden="true"
      /></span>
    </NuxtLink>
    <PopoverRoot>
      <PopoverTrigger class="hint" aria-label="Sobre a lista inteligente">
        <InfoIcon :size="16" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="z-[var(--z-dropdown)] w-[min(18rem,calc(100vw-2rem))] rounded-[var(--radius-md)] bg-[var(--color-foreground)] p-3 text-sm text-white shadow-[var(--shadow-md)]"
          aria-label="Sobre a lista inteligente"
          data-testid="dica-lista"
          side="bottom"
          :side-offset="2"
          :collision-padding="16"
        >
          Monte sua lista de compras: diga para quantas pessoas e por quanto tempo. A gente enche o
          carrinho e você ajusta.
          <PopoverArrow class="fill-[var(--color-foreground)]" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>

<style scoped>
/* O toque vale 44px; o botão desenhado é menor, para não pesar no alto da loja. */
.shortcut {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  border-radius: var(--radius-sm);
}
/* Canto reto, contorno e seta: os avisos ao lado são redondos e chapados, e este é para tocar. */
.shortcut span {
  display: inline-flex;
  min-height: 1.75rem;
  align-items: center;
  gap: 0.3rem;
  border: 1px solid color-mix(in srgb, var(--color-primary), white 55%);
  border-radius: var(--radius-sm);
  padding-inline: 0.5rem;
  color: var(--color-primary);
  background: var(--color-surface);
  box-shadow: 0 2px 0 color-mix(in srgb, var(--color-primary), white 70%);
  font-size: var(--text-xs);
  font-weight: 700;
  white-space: nowrap;
  transition:
    transform var(--duration-fast),
    box-shadow var(--duration-fast);
}
.shortcut:hover span {
  background: var(--color-secondary);
}
.shortcut:active span {
  box-shadow: none;
  transform: translateY(2px);
}
.hint {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  margin-left: -0.5rem;
  place-items: center;
  border-radius: var(--radius-full);
  color: var(--color-muted);
}
.hint:hover {
  color: var(--color-primary);
}
</style>
