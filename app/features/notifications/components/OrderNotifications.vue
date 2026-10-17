<script setup lang="ts">
import { BellIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { formatDateTime } from '~/utils/date'
import { CANAL, EVENTO, SITUACAO } from '../labels'

type Notification = components['schemas']['NotificacaoResponse']

const props = defineProps<{ orderId: string | number }>()
// Sem await: o histórico carrega junto com a página e o defineExpose precisa vir antes de qualquer await.
const { data, refresh } = useFetch<Notification[]>(
  () => `/api/admin/notificacoes/pedidos/${props.orderId}`,
  { key: `notificacoes-pedido-${props.orderId}` },
)
defineExpose({ refresh })
</script>

<template>
  <UiCard class="space-y-3" data-testid="avisos-do-pedido">
    <h2 class="flex items-center gap-2 font-bold"><BellIcon :size="17" />Avisos ao cliente</h2>
    <p v-if="!data?.length" class="text-sm text-[var(--color-muted)]">
      Nenhum aviso enviado ainda.
    </p>
    <ul v-else class="space-y-2">
      <li v-for="n in data" :key="n.id" class="text-sm">
        <div class="flex flex-wrap items-center gap-2">
          <strong>{{ EVENTO[n.evento ?? ''] ?? n.evento }}</strong>
          <span class="text-[var(--color-muted)]">· {{ CANAL[n.canal ?? ''] ?? n.canal }}</span>
          <UiBadge :tone="SITUACAO[n.situacao ?? '']?.tone ?? 'neutral'">{{
            SITUACAO[n.situacao ?? '']?.label ?? n.situacao
          }}</UiBadge>
        </div>
        <p class="text-xs text-[var(--color-muted)]">
          {{ n.criadaEm ? formatDateTime(n.criadaEm) : ''
          }}<template v-if="n.destinatario"> · {{ n.destinatario }}</template
          ><template v-if="n.detalhe"> · {{ n.detalhe }}</template>
        </p>
      </li>
    </ul>
  </UiCard>
</template>
