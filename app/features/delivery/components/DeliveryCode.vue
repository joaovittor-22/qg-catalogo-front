<script setup lang="ts">
import { ShieldCheckIcon } from '@lucide/vue'

/** Código que o cliente informa ao entregador para confirmar que recebeu o pedido. */
const props = defineProps<{ code: string }>()
const spelled = computed(() => props.code.split('').join(' '))
</script>

<template>
  <UiCard class="flex items-center gap-4" data-testid="codigo-de-entrega">
    <div class="min-w-0 flex-1">
      <h2 class="flex items-center gap-2 font-bold">
        <ShieldCheckIcon :size="18" aria-hidden="true" />Código de entrega
      </h2>
      <p class="mt-1 text-sm text-[var(--color-muted)]">
        Diga ao entregador só quando receber o pedido.
      </p>
    </div>
    <strong class="flex-none font-[var(--font-display)] text-3xl font-extrabold tracking-[0.12em]"
      ><span aria-hidden="true">{{ code }}</span
      ><span class="sr-only">{{ spelled }}</span></strong
    >
  </UiCard>
</template>
