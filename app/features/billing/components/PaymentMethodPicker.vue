<script setup lang="ts">
import { BarcodeIcon, CreditCardIcon, QrCodeIcon } from '@lucide/vue'
import type { PaymentMethod } from '../schemas'

const model = defineModel<PaymentMethod>({ required: true })
defineProps<{ parcelavel: boolean; maxParcelas: number }>()

const options = [
  { value: 'pix' as const, title: 'Pix', icon: QrCodeIcon },
  { value: 'boleto' as const, title: 'Boleto', icon: BarcodeIcon },
  { value: 'cartao' as const, title: 'Cartão de crédito', icon: CreditCardIcon },
]
</script>

<template>
  <div role="radiogroup" aria-label="Forma de pagamento" class="grid gap-3 sm:grid-cols-3">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      :data-testid="`metodo-${option.value}`"
      class="flex min-h-11 flex-col items-start gap-1 rounded-[var(--radius-lg)] border-2 p-4 text-left transition"
      :class="
        model === option.value
          ? 'border-[var(--color-primary)] bg-[var(--color-secondary)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]'
      "
      @click="model = option.value"
    >
      <component
        :is="option.icon"
        :size="22"
        class="text-[var(--color-primary)]"
        aria-hidden="true"
      />
      <strong>{{ option.title }}</strong>
      <span class="text-xs text-[var(--color-muted)]">
        <template v-if="option.value === 'pix'"
          >Aprovação imediata. O código vale 30 minutos.</template
        >
        <template v-else-if="option.value === 'boleto'">
          Vence em 3 dias úteis. Compensa em até 3 dias úteis.
        </template>
        <template v-else>
          Aprovação imediata<template v-if="parcelavel">
            · até {{ maxParcelas }}x sem juros</template
          >
        </template>
      </span>
    </button>
  </div>
</template>
