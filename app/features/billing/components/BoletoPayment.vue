<script setup lang="ts">
import { InfoIcon, LoaderCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { formatCurrency } from '~/utils/currency'
import { formatDate } from '~/utils/date'
import CopyField from './CopyField.vue'

type Charge = components['schemas']['CobrancaResponse']
defineProps<{ cobranca: Charge }>()
</script>

<template>
  <section class="space-y-5" aria-labelledby="boleto-titulo" data-testid="boleto">
    <div class="text-center">
      <h2 id="boleto-titulo" class="font-[var(--font-display)] text-2xl font-bold">
        Boleto gerado
      </h2>
      <p class="mt-1 text-3xl font-extrabold">{{ formatCurrency(cobranca.valor ?? 0) }}</p>
      <p v-if="cobranca.expiraEm" class="mt-1 text-sm text-[var(--color-muted)]">
        Vence em
        <strong data-testid="boleto-vencimento">{{ formatDate(cobranca.expiraEm) }}</strong>
      </p>
    </div>

    <CopyField
      v-if="cobranca.boletoLinhaDigitavel"
      label="Linha digitável"
      :value="cobranca.boletoLinhaDigitavel"
      button="Copiar linha digitável"
      testid="boleto-linha"
    />
    <CopyField
      v-if="cobranca.boletoCodigoBarras"
      label="Código de barras"
      :value="cobranca.boletoCodigoBarras"
      button="Copiar código de barras"
      testid="boleto-barras"
    />

    <a
      v-if="cobranca.boletoUrl"
      :href="cobranca.boletoUrl"
      target="_blank"
      rel="noopener"
      class="block"
    >
      <UiButton variant="outline" class="w-full">Baixar boleto (PDF)</UiButton>
    </a>

    <div class="flex gap-3 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)] p-4 text-sm">
      <InfoIcon :size="18" class="mt-0.5 shrink-0" aria-hidden="true" />
      <p>
        Pague pelo app do banco, no internet banking ou em lotéricas e agências, até o vencimento. A
        compensação pode levar <strong>até 3 dias úteis</strong>; o plano é liberado assim que o
        pagamento for confirmado.
      </p>
    </div>

    <p
      class="flex items-center justify-center gap-2 text-sm text-[var(--color-muted)]"
      role="status"
      aria-live="polite"
    >
      <LoaderCircleIcon :size="16" class="animate-spin" aria-hidden="true" />Aguardando a
      confirmação do pagamento…
    </p>
  </section>
</template>
