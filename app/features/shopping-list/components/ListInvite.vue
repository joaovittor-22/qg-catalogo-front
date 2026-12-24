<script setup lang="ts">
import { ChevronRightIcon, ListChecksIcon } from '@lucide/vue'

defineProps<{ to: string }>()
</script>

<template>
  <NuxtLink :to="to" class="invite" data-testid="convite-lista">
    <span class="invite-icon"><ListChecksIcon :size="22" aria-hidden="true" /></span>
    <span class="min-w-0 flex-1">
      <strong class="block">Monte sua lista de compras</strong>
      <span class="block text-sm text-[var(--color-muted)]"
        >Diga para quantas pessoas e por quanto tempo. A gente enche o carrinho e você ajusta.</span
      >
    </span>
    <ChevronRightIcon :size="20" aria-hidden="true" class="flex-none" />
  </NuxtLink>
</template>

<style scoped>
.invite {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-secondary);
  padding: var(--space-3) var(--space-4);
}
.invite:hover {
  border-color: var(--color-primary);
}
.invite-icon {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-full);
  color: var(--color-primary-foreground);
  background: var(--color-primary);
}
</style>
