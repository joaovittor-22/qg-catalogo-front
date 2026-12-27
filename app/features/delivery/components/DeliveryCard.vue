<script setup lang="ts">
import { BikeIcon, CheckCheckIcon, ReceiptIcon, UndoIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import StoreTracking from '~/features/tracking/components/StoreTracking.vue'
import { formatDateTime } from '~/utils/date'

type Delivery = components['schemas']['EntregaDoPedidoResponse']

/**
 * Entrega do pedido no painel (admin e atendente): quem leva, horários, mapa ao vivo, o que o
 * entregador anotou ou por que devolveu, e as saídas da loja quando o app do entregador falha
 * (RF-A14): marcar como entregue ou liberar para outro entregador.
 */
const props = defineProps<{
  delivery: Delivery
  orderId: string
  receiptUrl: string | null
  busy: boolean
  error?: string
}>()
const emit = defineEmits<{ release: [reason: string]; deliver: [note: string] }>()

const statusLabel: Record<string, string> = {
  em_rota: 'A caminho',
  entregue: 'Entregue',
  devolvida: 'Devolvida',
}
const deliverOpen = ref(false)
const releaseOpen = ref(false)
const note = ref('')
const reason = ref('')

const onRoute = computed(() => props.delivery.status === 'em_rota')
const returned = computed(() => props.delivery.status === 'devolvida')
/** Liberada pela loja: o motivo vem com o prefixo, que aqui ja esta dito por "Liberada por". */
function withoutStorePrefix(text?: string): string {
  return (text ?? '').replace(/^Liberado pela loja:?\s*/, '').trim()
}
const reasonText = computed(() => withoutStorePrefix(props.delivery.observacao))
const STORE_DEFAULT_NOTE = 'Marcada como entregue pela loja'
const noteText = computed(() =>
  props.delivery.observacao === STORE_DEFAULT_NOTE ? '' : (props.delivery.observacao ?? ''),
)

function openDeliver() {
  note.value = ''
  deliverOpen.value = true
}
function openRelease() {
  reason.value = ''
  releaseOpen.value = true
}
function confirmDeliver() {
  emit('deliver', note.value.trim())
  deliverOpen.value = false
}
function confirmRelease() {
  emit('release', reason.value.trim())
  releaseOpen.value = false
}
</script>

<template>
  <UiCard class="space-y-4" data-testid="entrega-do-pedido"
    ><div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-center gap-2">
        <BikeIcon :size="18" aria-hidden="true" />
        <div>
          <strong data-testid="entrega-entregador">{{
            delivery.entregadorNome ?? 'Entregador'
          }}</strong>
          <p class="text-sm text-[var(--color-muted)]">
            <span v-if="delivery.iniciadaEm">Saiu em {{ formatDateTime(delivery.iniciadaEm) }}</span
            ><span v-if="delivery.finalizadaEm && !onRoute">
              · {{ returned ? 'Devolvida' : 'Entregue' }} em
              {{ formatDateTime(delivery.finalizadaEm) }}</span
            >
          </p>
        </div>
      </div>
      <UiBadge
        :tone="returned ? 'warning' : delivery.status === 'entregue' ? 'success' : 'neutral'"
        data-testid="entrega-status"
        >{{ statusLabel[delivery.status ?? ''] ?? delivery.status }}</UiBadge
      >
    </div>

    <template v-if="onRoute">
      <StoreTracking :order-id="orderId" />
      <p v-if="delivery.codigoEntrega" class="text-sm" data-testid="entrega-codigo">
        Código de confirmação do cliente:
        <strong class="text-base tracking-[0.12em]">{{ delivery.codigoEntrega }}</strong
        >. Repita para o cliente se ele não encontrar; não passe ao entregador.
      </p>
      <div class="space-y-2 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-3">
        <p class="text-sm">
          O app do entregador falhou? Resolva por aqui. Fica registrado quem fez.
        </p>
        <div class="flex flex-wrap gap-2">
          <UiButton
            size="sm"
            :disabled="busy"
            data-testid="entrega-marcar-entregue"
            @click="openDeliver"
            ><CheckCheckIcon :size="16" aria-hidden="true" /> Marcar como entregue</UiButton
          ><UiButton
            size="sm"
            variant="outline"
            :disabled="busy"
            data-testid="entrega-liberar"
            @click="openRelease"
            ><UndoIcon :size="16" aria-hidden="true" /> Liberar para outro entregador</UiButton
          >
        </div>
      </div>
    </template>

    <div v-else-if="returned" class="space-y-1 text-sm" data-testid="entrega-devolvida">
      <p>
        <strong>{{
          delivery.encerradaPor
            ? `Liberada por ${delivery.encerradaPor}`
            : 'Devolvida pelo entregador'
        }}</strong
        >. O pedido voltou para a fila de entregas.
      </p>
      <p v-if="reasonText">Motivo: {{ reasonText }}</p>
    </div>

    <div
      v-else-if="noteText || delivery.encerradaPor"
      class="space-y-1 text-sm"
      data-testid="entrega-observacao"
    >
      <p v-if="delivery.encerradaPor">
        <strong>Marcada como entregue por {{ delivery.encerradaPor }}</strong> (o entregador não
        concluiu pelo app).
      </p>
      <p v-if="noteText">
        {{ delivery.encerradaPor ? 'Observação' : 'Observação do entregador' }}: {{ noteText }}
      </p>
    </div>

    <p v-if="delivery.codigoConferido" class="text-sm" data-testid="entrega-codigo-conferido">
      Recebimento confirmado com o código do cliente.
    </p>

    <p v-if="error" role="alert" class="text-sm text-[var(--color-danger)]">{{ error }}</p>

    <section
      v-if="delivery.devolucoes?.length"
      class="space-y-1 text-sm"
      aria-labelledby="devolucoes-titulo"
    >
      <h3 id="devolucoes-titulo" class="font-bold">Devoluções anteriores</h3>
      <ul class="space-y-1 text-[var(--color-muted)]" data-testid="entrega-devolucoes">
        <li v-for="(item, index) in delivery.devolucoes" :key="index">
          {{ item.liberadaPor ? `Liberada por ${item.liberadaPor}` : item.entregadorNome }}
          <span v-if="item.devolvidaEm">em {{ formatDateTime(item.devolvidaEm) }}</span
          ><span v-if="withoutStorePrefix(item.motivo)"
            >: {{ withoutStorePrefix(item.motivo) }}</span
          >
        </li>
      </ul>
    </section>

    <section v-if="!returned" aria-labelledby="comprovante-titulo" class="space-y-2">
      <h2 id="comprovante-titulo" class="flex items-center gap-2 font-bold">
        <ReceiptIcon :size="16" aria-hidden="true" />Comprovante de pagamento
      </h2>
      <a
        v-if="receiptUrl"
        :href="receiptUrl"
        target="_blank"
        rel="noopener"
        class="block w-fit rounded-xl border border-[var(--color-border)] p-1 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
        ><img
          :src="receiptUrl"
          alt="Foto do comprovante de pagamento enviada pelo entregador"
          class="max-h-72 rounded-lg object-contain"
          loading="lazy"
      /></a>
      <p v-if="receiptUrl && delivery.comprovanteEm" class="text-sm text-[var(--color-muted)]">
        Enviado em {{ formatDateTime(delivery.comprovanteEm) }} · toque para ampliar
      </p>
      <p v-else-if="!receiptUrl" class="text-sm text-[var(--color-muted)]">
        O entregador não enviou comprovante. É opcional.
      </p>
    </section>

    <UiDialog
      v-model:open="deliverOpen"
      title="Marcar como entregue"
      description="Use quando o pedido já foi entregue e o entregador não conseguiu concluir pelo app. O pedido é concluído e o cliente é avisado."
      ><label class="block font-bold"
        >Observação (opcional)<UiTextarea
          v-model="note"
          class="mt-1"
          maxlength="500"
          placeholder="Ex.: cliente confirmou por telefone"
          data-testid="entrega-observacao-loja"
      /></label>
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="deliverOpen = false">Voltar</UiButton
        ><UiButton :disabled="busy" data-testid="entrega-confirmar-entregue" @click="confirmDeliver"
          >Marcar como entregue</UiButton
        >
      </div></UiDialog
    >
    <UiDialog
      v-model:open="releaseOpen"
      title="Liberar para outro entregador"
      description="O pedido volta para a fila de entregas e este entregador fica livre. O app dele para de rastrear."
      ><label class="block font-bold"
        >Motivo (opcional)<UiTextarea
          v-model="reason"
          class="mt-1"
          maxlength="300"
          placeholder="Ex.: celular do entregador sem bateria"
          data-testid="entrega-motivo-liberar"
      /></label>
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="releaseOpen = false">Voltar</UiButton
        ><UiButton
          variant="danger"
          :disabled="busy"
          data-testid="entrega-confirmar-liberar"
          @click="confirmRelease"
          >Liberar pedido</UiButton
        >
      </div></UiDialog
    ></UiCard
  >
</template>
