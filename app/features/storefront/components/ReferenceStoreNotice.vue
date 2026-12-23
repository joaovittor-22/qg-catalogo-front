<script setup lang="ts">
import { InfoIcon } from '@lucide/vue'
import type { StoreType } from '../types'

/**
 * Loja pública: não vende, só ajuda a montar o pedido enviado a uma loja de terceiros. Nas lojas
 * privadas, que vendem, não aparece.
 */
defineProps<{ type?: StoreType }>()
</script>

<template>
  <aside
    v-if="type === 'PUBLICA'"
    aria-label="Aviso sobre preços e vendas"
    data-testid="aviso-loja-referencia"
    class="flex gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-sm"
  >
    <InfoIcon :size="18" class="mt-0.5 flex-none text-[var(--color-primary)]" aria-hidden="true" />
    <p>
      <strong>Preços de referência</strong>, com base no valor médio em lojas. Esta página não
      vende: a loja que receber o pedido confirma os preços e o total.
    </p>
  </aside>
</template>
