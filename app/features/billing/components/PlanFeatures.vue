<script setup lang="ts">
import { CheckIcon, XIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'

type Plan = components['schemas']['PlanoResponse']
// Só o escopo: serve tanto ao plano do painel quanto ao plano público da página inicial.
const props = defineProps<{
  plan: Pick<Plan, 'limitePedidosMes' | 'dominioProprio' | 'personalizacaoCores'>
}>()

/** O escopo do plano, na ordem em que a loja o compara. */
const items = computed(() => [
  {
    label: props.plan.limitePedidosMes
      ? `${props.plan.limitePedidosMes} pedidos por mês`
      : 'Pedidos ilimitados',
    on: true,
  },
  { label: 'Domínio próprio', on: Boolean(props.plan.dominioProprio) },
  { label: 'Personalização de cores', on: Boolean(props.plan.personalizacaoCores) },
])
</script>

<template>
  <ul class="space-y-2 text-sm">
    <li v-for="item in items" :key="item.label" class="flex items-center gap-2">
      <component
        :is="item.on ? CheckIcon : XIcon"
        :size="16"
        :class="item.on ? 'text-[var(--color-success)]' : 'text-[var(--color-muted)]'"
        aria-hidden="true"
      />
      <span :class="item.on ? '' : 'text-[var(--color-muted)] line-through'">{{ item.label }}</span>
      <span class="sr-only">{{ item.on ? ' (incluído)' : ' (não incluído)' }}</span>
    </li>
  </ul>
</template>
