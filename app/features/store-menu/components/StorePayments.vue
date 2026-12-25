<script setup lang="ts">
import { BanknoteIcon, CreditCardIcon, QrCodeIcon } from '@lucide/vue'
import type { PaymentMethod } from '../../storefront/types'
import { normalizeStatus, paymentLabel } from '../../orders/utils/status'

defineProps<{ payments: PaymentMethod[] }>()
function icon(type?: string) {
  const known: Record<string, typeof CreditCardIcon> = { pix: QrCodeIcon, dinheiro: BanknoteIcon }
  return known[normalizeStatus(type)] ?? CreditCardIcon
}
</script>

<template>
  <p v-if="!payments.length" class="text-sm text-[var(--color-muted)]">
    A loja ainda não informou como recebe.
  </p>
  <div v-else>
    <ul>
      <li
        v-for="payment in payments"
        :key="payment.id"
        class="flex min-h-12 items-center gap-3 border-b border-[var(--color-border)] font-semibold last:border-0"
      >
        <component
          :is="icon(payment.tipo)"
          :size="19"
          class="flex-none text-[var(--color-primary)]"
          aria-hidden="true"
        />{{ paymentLabel(payment.tipo) }}
      </li>
    </ul>
    <p class="mt-3 text-sm text-[var(--color-muted)]">
      Você paga ao receber ou retirar o pedido. A escolha é feita ao finalizar.
    </p>
  </div>
</template>
