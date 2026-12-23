<script setup lang="ts">
import { PopoverAnchor, PopoverArrow, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'

/** Uma dica só para a lista inteira: abre ao lado do "i" que foi tocado. */
const anchor = ref<HTMLElement>()
const open = ref(false)

function toggle(button: HTMLElement) {
  open.value = !(open.value && anchor.value === button)
  anchor.value = button
}
function keepForToggle(event: CustomEvent<{ originalEvent: Event }>) {
  // Tocar de novo no mesmo "i" fecha pelo clique; sem isto, fecharia e abriria outra vez.
  if (anchor.value?.contains(event.detail.originalEvent.target as Node)) event.preventDefault()
}
function returnFocus(event: Event) {
  event.preventDefault()
  anchor.value?.focus({ preventScroll: true })
}
defineExpose({ toggle })
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor v-if="anchor" :reference="anchor" />
    <PopoverPortal>
      <PopoverContent
        class="z-[var(--z-dropdown)] w-[min(18rem,calc(100vw-2rem))] rounded-[var(--radius-md)] bg-[var(--color-foreground)] p-3 text-sm text-white shadow-[var(--shadow-md)]"
        aria-label="Sobre o preço"
        data-testid="dica-preco"
        side="top"
        :side-offset="4"
        :collision-padding="16"
        @pointer-down-outside="keepForToggle"
        @close-auto-focus="returnFocus"
      >
        Preço estimado, com base no valor médio em lojas. Esta página não vende: só ajuda você a
        fazer o pedido a uma loja de terceiros, que confirma o preço final.
        <PopoverArrow class="fill-[var(--color-foreground)]" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
