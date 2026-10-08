<script setup lang="ts">
import { ChevronRightIcon, ClipboardListIcon, MapPinIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { ORDER_STATUSES, orderStatusLabel } from '../../../../shared/constants/orders'
import { formatDateTime } from '~/utils/date'
type Order = components['schemas']['PedidoResponse']
type Counts = components['schemas']['ContagemStatusResponse']
definePageMeta({ layout: 'admin', middleware: 'auth' })
const selectedStatus = ref('')
const { data: counts } = await useFetch<Counts>('/api/admin/pedidos/contagem')
const {
  data: orders,
  status,
  error,
  refresh,
} = await useFetch<Order[]>('/api/admin/pedidos', {
  query: computed(() => (selectedStatus.value ? { status: selectedStatus.value } : {})),
})
function tone(value?: string) {
  return value === 'CANCELADO'
    ? 'danger'
    : value === 'CONCLUIDO'
      ? 'success'
      : value === 'NOVO'
        ? 'warning'
        : 'neutral'
}
</script>
<template>
  <div>
    <PageHeader
      eyebrow="Operação"
      title="Pedidos"
      description="Acompanhe o balcão digital em tempo real."
    />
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
              {{ order.formaPagamento }}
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
