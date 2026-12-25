<script setup lang="ts">
import { describeItem, measuredTotal, measureOf } from '~/features/products/utils/measure'
import { ArrowLeftIcon, CheckIcon, MessageCircleIcon, PhoneIcon, XCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import OrderNotifications from '~/features/notifications/components/OrderNotifications.vue'
import OrderRatingCard from '~/features/ratings/components/OrderRatingCard.vue'
import DeliveryCard from '~/features/delivery/components/DeliveryCard.vue'
import { describePreference } from '~/features/cart/utils/preference'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatDateTime } from '~/utils/date'
import { formatPhone } from '~/utils/phone'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'
import { orderStatusLabel } from '~~/shared/constants/orders'
type Order = components['schemas']['PedidoResponse']
type Summary = components['schemas']['ResumoConferenciaResponse']
type Rating = components['schemas']['AvaliacaoNoPainelResponse']
type Delivery = components['schemas']['EntregaDoPedidoResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const route = useRoute()
const id = String(route.params.id)
const orderEndpoint = `/api/admin/pedidos/${id}`
const summaryEndpoint = `${orderEndpoint}/conferencia`
const { data: order, status, error, refresh } = await useFetch<Order>(orderEndpoint)
const { data: summary, refresh: refreshSummary } = await useFetch<Summary>(summaryEndpoint)
const discount = computed(() => summary.value?.pedido?.desconto ?? order.value?.desconto ?? 0)
// 204 (ninguém saiu com o pedido) chega vazio.
const { data: delivery, refresh: refreshDelivery } = await useFetch<Delivery | null>(
  `${orderEndpoint}/entrega`,
)
// 204 enquanto o pedido não pode ser avaliado: ainda não concluído, ou loja pública.
const { data: rating, refresh: refreshRating } = await useFetch<Rating | null>(
  `${orderEndpoint}/avaliacao`,
)
const receiptUrl = computed(() =>
  delivery.value?.temComprovante
    ? `${orderEndpoint}/comprovante-entrega?v=${encodeURIComponent(delivery.value.comprovanteEm ?? '')}`
    : null,
)
// Com o entregador a caminho, o comprovante pode chegar a qualquer momento.
let deliveryTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  deliveryTimer = setInterval(() => {
    if (delivery.value?.status === 'em_rota') refreshDelivery()
  }, 15000)
})
onBeforeUnmount(() => clearInterval(deliveryTimer))
// A API devolve o status em minúsculas ("novo"); os botões comparam com o nome em maiúsculas.
const currentStatus = computed(() => order.value?.status?.toUpperCase())
const decisions = reactive<Record<number, string>>({})
const conferenceError = ref('')
const instructions = ref('')
const cancelOpen = ref(false)
const cancelReason = ref('')
const busy = ref(false)
watch(
  order,
  (value) => {
    for (const item of value?.itens ?? [])
      // A API fala em minúsculas ("faltou"); pendente ainda não conferido conta como encontrado.
      if (item.id)
        decisions[item.id] = item.situacao?.toUpperCase() === 'FALTOU' ? 'FALTOU' : 'ENCONTRADO'
  },
  { immediate: true },
)
async function conference() {
  if (!order.value) return
  busy.value = true
  conferenceError.value = ''
  try {
    summary.value = await $fetch<Summary>(summaryEndpoint, {
      method: 'POST',
      body: {
        itens: (order.value.itens ?? []).flatMap((item) =>
          item.id
            ? [{ itemId: item.id, situacao: (decisions[item.id] ?? 'ENCONTRADO').toLowerCase() }]
            : [],
        ),
        instrucoes: instructions.value,
      },
    })
    await refresh()
  } catch (failure) {
    conferenceError.value = errorMessage(
      failure,
      'Não foi possível salvar a conferência. Tente de novo.',
    )
  } finally {
    busy.value = false
  }
}
/** RF-P12: faltou o item e também o substituto escolhido; sai do total e o cliente é avisado. */
const substituteMessage = ref<{ itemId: number; tone: 'success' | 'danger'; text: string }>()
async function markSubstituteMissing(itemId: number, itemName?: string) {
  busy.value = true
  substituteMessage.value = undefined
  try {
    summary.value = await $fetch<Summary>(`${orderEndpoint}/itens/${itemId}/substituto-em-falta`, {
      method: 'POST',
    })
    await refresh()
    substituteMessage.value = {
      itemId,
      tone: 'success',
      text: `${itemName ?? 'Item'} sem substituto: não é incluído no total, que foi recalculado.`,
    }
    atualizarAvisos()
  } catch (error) {
    substituteMessage.value = {
      itemId,
      tone: 'danger',
      text: errorMessage(error, 'Não foi possível marcar o substituto em falta. Tente de novo.'),
    }
  } finally {
    busy.value = false
  }
}

/** RF-A14: o app do entregador falhou; a loja conclui ou libera e fica registrado quem foi. */
const deliveryError = ref('')
async function deliveryAction(path: string, body: Record<string, string>, fallback: string) {
  busy.value = true
  deliveryError.value = ''
  try {
    order.value = await $fetch<Order>(`${orderEndpoint}/${path}`, { method: 'POST', body })
    await Promise.all([refreshDelivery(), refreshSummary(), refreshRating()])
    atualizarAvisos()
  } catch (error) {
    deliveryError.value = errorMessage(error, fallback)
  } finally {
    busy.value = false
  }
}
function deliverByStore(note: string) {
  return deliveryAction(
    'concluir-entrega',
    note ? { observacao: note } : {},
    'Não foi possível marcar como entregue. Tente de novo.',
  )
}
function releaseDelivery(reason: string) {
  return deliveryAction(
    'liberar-entrega',
    reason ? { motivo: reason } : {},
    'Não foi possível liberar o pedido. Tente de novo.',
  )
}
const avisos = ref<{ refresh: () => Promise<void> }>()
/** Os avisos saem em segundo plano, logo depois da mudança: confere de novo em instantes. */
function atualizarAvisos() {
  setTimeout(() => void avisos.value?.refresh(), 1500)
}
async function cancelOrder() {
  busy.value = true
  try {
    summary.value = await $fetch<Summary>(`${orderEndpoint}/cancelamento`, {
      method: 'POST',
      body: { motivo: cancelReason.value },
    })
    cancelOpen.value = false
    await refresh()
    atualizarAvisos()
  } finally {
    busy.value = false
  }
}
async function changeStatus(next: string) {
  busy.value = true
  try {
    order.value = await $fetch<Order>(`${orderEndpoint}/status`, {
      method: 'PATCH',
      body: { status: next },
    })
    atualizarAvisos()
    await Promise.all([refreshSummary(), refreshRating()])
  } finally {
    busy.value = false
  }
}
function openWhatsApp() {
  const url = summary.value?.whatsappResumoUrl ?? order.value?.whatsappUrl
  if (url && isSafeWhatsAppUrl(url)) window.open(url, '_blank', 'noopener,noreferrer')
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Conferência"
      :title="`Pedido #${order?.numero ?? id}`"
      :description="
        order?.createdAt ? formatDateTime(order.createdAt) : 'Revise cada item antes de avançar.'
      "
      ><template #actions
        ><NuxtLink to="/admin/pedidos"
          ><UiButton variant="outline"><ArrowLeftIcon :size="17" />Voltar</UiButton></NuxtLink
        ><UiButton variant="danger" :disabled="busy" @click="cancelOpen = true"
          ><XCircleIcon :size="17" />Cancelar pedido</UiButton
        ></template
      ></PageHeader
    ><AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar o pedido"
      @retry="refresh"
    />
    <div v-else-if="order" class="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
      <div class="space-y-4">
        <UiCard
          ><div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <strong class="text-lg">{{ order.clienteNome }}</strong>
              <p class="flex items-center gap-1 text-sm">
                <PhoneIcon :size="14" />{{ formatPhone(order.clienteTelefone ?? '') }}
              </p>
              <p class="mt-2 text-sm text-[var(--color-muted)]">
                {{ order.tipo === 'retirada' ? 'Retirada no local' : order.enderecoResumo }}
              </p>
            </div>
            <UiBadge>{{ orderStatusLabel(order.status) }}</UiBadge>
          </div></UiCard
        >
        <DeliveryCard
          v-if="delivery"
          :delivery="delivery"
          :order-id="id"
          :receipt-url="receiptUrl"
          :busy="busy"
          :error="deliveryError"
          @deliver="deliverByStore"
          @release="releaseDelivery"
        />
        <h2 class="font-[var(--font-display)] text-xl font-bold">Itens do pedido</h2>
        <UiCard v-for="item in order.itens" :key="item.id" class="space-y-3"
          ><div class="flex justify-between gap-4">
            <div>
              <strong>{{
                describeItem(item.qtd ?? 1, item.nomeProduto ?? '', measureOf(item))
              }}</strong>
              <p class="text-sm text-[var(--color-muted)]">
                {{ item.observacao || 'Sem observações' }}
              </p>
            </div>
            <MoneyDisplay
              :value="
                item.valorFinal ??
                measuredTotal(item.precoUnit ?? 0, item.qtd ?? 1, measureOf(item))
              "
            />
          </div>
          <p
            v-if="item.preferenciaFalta"
            class="rounded-lg bg-[var(--color-surface-muted)] p-2 text-sm"
          >
            Se faltar: {{ describePreference(item.preferenciaFalta, item.substitutoNome) }}
          </p>
          <div v-if="item.id" class="grid grid-cols-2 gap-2">
            <button
              class="min-h-11 rounded-xl border font-bold"
              :class="
                decisions[item.id] === 'ENCONTRADO'
                  ? 'border-[var(--color-primary)] bg-[var(--color-secondary)] text-[var(--color-primary)]'
                  : 'border-[var(--color-border)]'
              "
              @click="decisions[item.id] = 'ENCONTRADO'"
            >
              <CheckIcon :size="16" class="inline" /> Encontrado</button
            ><button
              class="min-h-11 rounded-xl border font-bold"
              :class="
                decisions[item.id] === 'FALTOU'
                  ? 'border-[var(--color-danger)] bg-[color-mix(in_srgb,var(--color-danger),white_90%)] text-[var(--color-danger)]'
                  : 'border-[var(--color-border)]'
              "
              @click="decisions[item.id] = 'FALTOU'"
            >
              Faltou
            </button>
          </div>
          <UiButton
            v-if="
              item.id &&
              (item.substitutoProdutoId || item.preferenciaFalta === 'similar') &&
              decisions[item.id] === 'FALTOU'
            "
            size="sm"
            variant="outline"
            :disabled="busy"
            data-testid="substituto-em-falta"
            @click="markSubstituteMissing(item.id, item.nomeProduto)"
            >{{
              item.preferenciaFalta === 'similar'
                ? 'Similar também em falta'
                : 'Substituto também em falta'
            }}</UiButton
          >
          <p
            v-if="substituteMessage && substituteMessage.itemId === item.id"
            :role="substituteMessage.tone === 'danger' ? 'alert' : 'status'"
            class="text-sm"
            :class="
              substituteMessage.tone === 'danger'
                ? 'text-[var(--color-danger)]'
                : 'text-[var(--color-success)]'
            "
          >
            {{ substituteMessage.text }}
          </p></UiCard
        ><label class="block font-bold"
          >Instruções da separação<UiTextarea
            v-model="instructions"
            class="mt-1"
            placeholder="Observações para o resumo"
        /></label>
      </div>
      <aside class="sticky top-6 space-y-4">
        <UiCard class="space-y-3"
          ><h2 class="font-[var(--font-display)] text-xl font-bold">Resumo</h2>
          <div class="flex justify-between">
            <span>Subtotal</span
            ><MoneyDisplay :value="summary?.subtotalOriginal ?? order.subtotal ?? 0" />
          </div>
          <div class="flex justify-between">
            <span>Ajustes</span><MoneyDisplay :value="summary?.ajustes ?? order.ajustes ?? 0" />
          </div>
          <div v-if="discount" class="flex justify-between gap-3" data-testid="desconto-cupom">
            <span
              >Cupom<span class="block text-xs text-[var(--color-muted)]">{{
                order.cupom
              }}</span></span
            ><span class="shrink-0">− <MoneyDisplay :value="discount" /></span>
          </div>
          <div class="flex justify-between">
            <span>Frete</span><MoneyDisplay :value="summary?.frete ?? order.frete ?? 0" />
          </div>
          <div class="flex justify-between border-t pt-3 text-lg font-bold">
            <span>Total</span
            ><MoneyDisplay :value="summary?.totalAjustado ?? order.totalAjustado ?? 0" />
          </div>
          <p
            v-for="alert in summary?.alertas"
            :key="alert"
            class="rounded-lg bg-[color-mix(in_srgb,var(--color-warning),white_84%)] p-2 text-sm"
          >
            {{ alert }}
          </p></UiCard
        >
        <p v-if="conferenceError" role="alert" class="text-sm font-bold text-[var(--color-danger)]">
          {{ conferenceError }}
        </p>
        <UiButton class="w-full" :disabled="busy" @click="conference">Salvar conferência</UiButton
        ><UiButton
          class="w-full"
          variant="secondary"
          :disabled="!summary?.whatsappResumoUrl && !order.whatsappUrl"
          @click="openWhatsApp"
          ><MessageCircleIcon :size="18" />Enviar resumo</UiButton
        ><UiButton
          v-if="currentStatus === 'NOVO'"
          class="w-full"
          variant="outline"
          :disabled="busy"
          @click="changeStatus('EM_SEPARACAO')"
          >Iniciar separação</UiButton
        ><UiButton
          v-if="currentStatus === 'EM_SEPARACAO'"
          class="w-full"
          variant="outline"
          :disabled="busy"
          @click="changeStatus('SAIU_PARA_ENTREGA')"
          >Saiu para entrega</UiButton
        ><UiButton
          v-if="currentStatus === 'SAIU_PARA_ENTREGA'"
          class="w-full"
          variant="outline"
          :disabled="busy"
          @click="changeStatus('CONCLUIDO')"
          >Concluir pedido</UiButton
        >
        <OrderRatingCard v-if="rating" :rating="rating" />
        <OrderNotifications ref="avisos" :order-id="id" />
      </aside>
    </div>
    <UiDialog
      v-model:open="cancelOpen"
      title="Cancelar pedido"
      description="Informe o motivo para manter o histórico claro."
      ><label class="block font-bold"
        >Motivo<UiTextarea v-model="cancelReason" class="mt-1"
      /></label>
      <div class="mt-4 flex justify-end gap-2">
        <UiButton variant="ghost" @click="cancelOpen = false">Voltar</UiButton
        ><UiButton variant="danger" :disabled="busy" @click="cancelOrder"
          >Confirmar cancelamento</UiButton
        >
      </div></UiDialog
    >
  </div>
</template>
