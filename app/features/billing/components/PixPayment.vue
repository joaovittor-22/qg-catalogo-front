<script setup lang="ts">
import { ClockIcon, LoaderCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { pixDeadline } from '~/features/billing/utils/pix'
import { formatCurrency } from '~/utils/currency'
import CopyField from './CopyField.vue'
import QrCode from './QrCode.vue'

type Charge = components['schemas']['CobrancaResponse']
const props = defineProps<{ cobranca: Charge }>()

/** Prazo do Pix: contagem regressiva (contratação) ou data e hora (renovação, vale dias). */
const now = ref(Date.now())
useIntervalFn(() => (now.value = Date.now()), 1000)
const deadline = computed(() => pixDeadline(props.cobranca.expiraEm, now.value))
</script>

<template>
  <section class="space-y-5" aria-labelledby="pix-titulo" data-testid="pix">
    <div class="text-center">
      <h2 id="pix-titulo" class="font-[var(--font-display)] text-2xl font-bold">Pague com Pix</h2>
      <p class="mt-1 text-3xl font-extrabold">{{ formatCurrency(cobranca.valor ?? 0) }}</p>
      <p
        v-if="deadline"
        class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-sm font-semibold"
      >
        <ClockIcon :size="15" aria-hidden="true" />{{ deadline.label }}
        <span data-testid="pix-contagem">{{ deadline.value }}</span>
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
