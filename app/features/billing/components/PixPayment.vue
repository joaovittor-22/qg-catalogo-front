<script setup lang="ts">
import { ClockIcon, LoaderCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { formatCurrency } from '~/utils/currency'
import CopyField from './CopyField.vue'
import QrCode from './QrCode.vue'

type Charge = components['schemas']['CobrancaResponse']
const props = defineProps<{ cobranca: Charge }>()

/** Quanto falta para o Pix vencer, como 29:41. */
const now = ref(Date.now())
useIntervalFn(() => (now.value = Date.now()), 1000)
const remaining = computed(() => {
  if (!props.cobranca.expiraEm) return ''
  const ms = Math.max(0, Date.parse(props.cobranca.expiraEm) - now.value)
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})
</script>

<template>
  <section class="space-y-5" aria-labelledby="pix-titulo" data-testid="pix">
    <div class="text-center">
      <h2 id="pix-titulo" class="font-[var(--font-display)] text-2xl font-bold">Pague com Pix</h2>
      <p class="mt-1 text-3xl font-extrabold">{{ formatCurrency(cobranca.valor ?? 0) }}</p>
      <p
        v-if="remaining"
        class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-sm font-semibold"
      >
        <ClockIcon :size="15" aria-hidden="true" />Expira em
        <span data-testid="pix-contagem">{{ remaining }}</span>
      </p>
    </div>

    <QrCode v-if="cobranca.pixCopiaECola" :value="cobranca.pixCopiaECola" label="QR Code do Pix" />

    <CopyField
      v-if="cobranca.pixCopiaECola"
      label="Pix Copia e Cola"
      :value="cobranca.pixCopiaECola"
      button="Copiar código Pix"
      testid="pix-codigo"
    />

    <ol class="space-y-2 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)] p-4 text-sm">
      <li><strong>1.</strong> Abra o app do seu banco e escolha pagar com <strong>Pix</strong>.</li>
      <li>
        <strong>2.</strong> Leia o QR Code ou use <strong>Pix Copia e Cola</strong> com o código
        acima.
      </li>
      <li>
        <strong>3.</strong> Confira o valor e confirme. O plano é liberado automaticamente, sem
        precisar enviar comprovante.
      </li>
    </ol>

    <p
      class="flex items-center justify-center gap-2 text-sm text-[var(--color-muted)]"
      role="status"
      aria-live="polite"
    >
      <LoaderCircleIcon :size="16" class="animate-spin" aria-hidden="true" />Aguardando o pagamento…
    </p>
  </section>
</template>
