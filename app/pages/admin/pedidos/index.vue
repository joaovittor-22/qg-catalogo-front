<script setup lang="ts">
import { describeItem, measureOf } from '~/features/products/utils/measure'
import { CheckIcon, ChevronRightIcon, ClipboardListIcon, MapPinIcon, SearchIcon } from '@lucide/vue'
import { FetchError } from 'ofetch'
import type { components } from '../../../../shared/api/generated/schema'
import { ORDER_STATUSES, orderStatusLabel } from '~~/shared/constants/orders'
import { formatDateTime } from '~/utils/date'
import { useAuth } from '~/features/auth/composables/useAuth'
import { planLimitMessage } from '~/features/billing/utils/errors'
import { orderNumberFromInput } from '~/features/orders/utils/order-number'
import { paymentLabel } from '~/features/orders/utils/status'
type Order = components['schemas']['PedidoResponse']
type Counts = components['schemas']['ContagemStatusResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
// O plano é do admin da loja: o atendente só lê a mensagem do limite.
const isAttendant = computed(() => useAuth().user.value?.papel === 'ATENDENTE')
const selectedStatus = ref('')
const { data: counts, refresh: refreshCounts } = await useFetch<Counts>(
  '/api/admin/pedidos/contagem',
)
const {
  data: orders,
  status,
  error,
  refresh,
} = await useFetch<Order[]>('/api/admin/pedidos', {
  query: computed(() => (selectedStatus.value ? { status: selectedStatus.value } : {})),
})
function tone(value?: string) {
  const normalized = value?.toUpperCase()
  return normalized === 'CANCELADO'
    ? 'danger'
    : normalized === 'CONCLUIDO'
      ? 'success'
      : normalized === 'NOVO'
        ? 'warning'
        : 'neutral'
}

// RF-A15 a A17: o pedido só entra na lista depois de confirmado pelo número.
const confirmNumber = ref('')
const pendingOrder = ref<Order>()
const confirmBusy = ref(false)
const confirmMessage = ref<{ tone: 'success' | 'danger'; text: string; plans?: boolean }>()

function confirmError(error: unknown): string {
  // Passou da franquia do plano: a API diz quanto usou, o limite e quando renova.
  const limit = planLimitMessage(error)
  if (limit) return limit
  const status = error instanceof FetchError ? error.statusCode : undefined
  if (status === 404) return 'Nenhum pedido com este número nesta loja.'
  if (status === 409) return 'Este pedido já foi confirmado.'
  if (status === 422) return 'Este pedido expirou sem confirmação. Peça ao cliente para refazer.'
  return 'Não foi possível concluir. Tente novamente.'
}

async function findPending() {
  const numero = orderNumberFromInput(confirmNumber.value)
  if (!numero || confirmBusy.value) return
  confirmBusy.value = true
  confirmMessage.value = undefined
  pendingOrder.value = undefined
  try {
    const found = await $fetch<Order>(`/api/admin/pedidos/pendentes/${encodeURIComponent(numero)}`)
    pendingOrder.value = found
    if (found.confirmado)
      confirmMessage.value = { tone: 'danger', text: 'Este pedido já foi confirmado.' }
  } catch (error) {
    confirmMessage.value = { tone: 'danger', text: confirmError(error) }
  } finally {
    confirmBusy.value = false
  }
}

// T1.10: veio do link da mensagem do WhatsApp: preenche e busca o resumo, sem confirmar.
const route = useRoute()
onMounted(() => {
  const fromLink = route.query.confirmar
  if (typeof fromLink !== 'string' || !fromLink.trim()) return
  confirmNumber.value = orderNumberFromInput(fromLink)
  void findPending()
})

async function confirmPending() {
  if (!pendingOrder.value?.numero || confirmBusy.value) return
  confirmBusy.value = true
  try {
    const confirmed = await $fetch<Order>('/api/admin/pedidos/confirmar', {
      method: 'POST',
      body: { numero: pendingOrder.value.numero },
    })
    confirmMessage.value = {
      tone: 'success',
      text: `Pedido #${confirmed.numero} confirmado. Ele já está na lista.`,
    }
    pendingOrder.value = undefined
    confirmNumber.value = ''
    await Promise.all([refresh(), refreshCounts()])
  } catch (error) {
    confirmMessage.value = {
      tone: 'danger',
      text: confirmError(error),
      plans: planLimitMessage(error) !== undefined,
    }
  } finally {
    confirmBusy.value = false
  }
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Operação"
      title="Pedidos"
      description="Acompanhe o balcão digital em tempo real."
    />
    <UiCard class="mb-5 space-y-3">
      <div>
        <h2 class="font-[var(--font-display)] text-lg font-bold">Confirmar pedido</h2>
        <p class="text-sm text-[var(--color-muted)]">
          Chegou a mensagem no WhatsApp? Digite o número do pedido (ou cole o link) para ele entrar
          na lista.
        </p>
      </div>
      <form class="flex gap-2" @submit.prevent="findPending">
        <label class="sr-only" for="confirm-number">Número do pedido</label>
        <UiInput
          id="confirm-number"
          v-model="confirmNumber"
          class="flex-1 uppercase"
          autocomplete="off"
          autocapitalize="characters"
          placeholder="Ex.: K7M2P9"
        />
        <UiButton type="submit" variant="outline" :disabled="confirmBusy || !confirmNumber.trim()">
          <SearchIcon :size="17" />Buscar
        </UiButton>
      </form>
      <div
        v-if="pendingOrder && !pendingOrder.confirmado"
        class="rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-4"
      >
        <p class="text-sm text-[var(--color-muted)]">Confira com a mensagem recebida:</p>
        <p class="mt-1 font-bold">#{{ pendingOrder.numero }} · {{ pendingOrder.clienteNome }}</p>
        <ul class="mt-2 space-y-1 text-sm">
          <li v-for="item in pendingOrder.itens" :key="item.id">
            {{ describeItem(item.qtd ?? 1, item.nomeProduto ?? '', measureOf(item)) }}
          </li>
        </ul>
        <p class="mt-2 text-sm">
          {{ pendingOrder.tipo === 'retirada' ? 'Retirada no local' : pendingOrder.enderecoResumo }}
        </p>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
          <strong class="text-lg"><MoneyDisplay :value="pendingOrder.totalAjustado ?? 0" /></strong>
          <UiButton :disabled="confirmBusy" @click="confirmPending">
            <CheckIcon :size="17" />Confirmar recebimento
          </UiButton>
        </div>
      </div>
      <p
        v-if="confirmMessage"
        :role="confirmMessage.tone === 'danger' ? 'alert' : 'status'"
        class="text-sm font-bold"
        :class="
          confirmMessage.tone === 'danger'
            ? 'text-[var(--color-danger)]'
            : 'text-[var(--color-success)]'
        "
      >
        {{ confirmMessage.text }}
        <NuxtLink
          v-if="confirmMessage.plans && !isAttendant"
          to="/admin/pagamentos"
          class="ml-1 underline underline-offset-2"
          >Ver planos</NuxtLink
        >
      </p>
    </UiCard>
    <div class="mb-5 flex gap-2 overflow-x-auto pb-2">
      <button
        v-for="tab in ORDER_STATUSES"
        :key="tab.value"
        class="whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition"
        :class="
          selectedStatus === tab.value
            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
            : 'border-[var(--color-border)] bg-[var(--color-surface)]'
        "
        @click="selectedStatus = tab.value"
      >
        {{ tab.label
        }}<span v-if="tab.count" class="ml-1 opacity-75">({{ counts?.[tab.count] ?? 0 }})</span>
      </button>
    </div>
    <AdminListSkeleton v-if="status === 'pending'" /><ErrorState
      v-else-if="error"
      title="Não foi possível carregar os pedidos"
      @retry="refresh"
    /><EmptyState
      v-else-if="!orders?.length"
      title="Nenhum pedido por aqui"
      description="Novos pedidos aparecerão nesta lista."
      ><ClipboardListIcon class="mx-auto"
    /></EmptyState>
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <NuxtLink v-for="order in orders" :key="order.id" :to="`/admin/pedidos/${order.id}`"
        ><UiCard
          class="flex h-full items-center gap-4 transition hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)]"
          ><div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <strong class="font-[var(--font-display)] text-lg"
                >Pedido #{{ order.numero ?? order.id }}</strong
              ><UiBadge :tone="tone(order.status)">{{ orderStatusLabel(order.status) }}</UiBadge>
            </div>
            <p class="mt-1 font-bold">{{ order.clienteNome }}</p>
            <p class="mt-1 flex items-center gap-1 truncate text-sm text-[var(--color-muted)]">
              <MapPinIcon :size="14" />{{
                order.tipo === 'RETIRADA' ? 'Retirada no local' : order.enderecoResumo
              }}
            </p>
            <p class="mt-2 text-xs text-[var(--color-muted)]">
              {{ order.createdAt ? formatDateTime(order.createdAt) : '' }} ·
              {{ paymentLabel(order.formaPagamento) }}
            </p>
          </div>
          <div class="text-right">
            <MoneyDisplay :value="order.totalAjustado ?? order.subtotal ?? 0" /><ChevronRightIcon
              class="ml-auto mt-3 text-[var(--color-primary)]"
            /></div></UiCard
      ></NuxtLink>
    </div>
  </div>
</template>
