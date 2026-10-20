<script setup lang="ts">
import { SignalLowIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import TrackingMap from '~/features/tracking/components/TrackingMap.client.vue'
import { formatDistance, remainingMeters, type LngLat } from '~/features/tracking/utils/geo'
import { formatTime } from '~/utils/date'

type Tracking = components['schemas']['RastreioResponse']
type Company = components['schemas']['EmpresaResponse']

/** Rastreio da entrega no painel da loja (admin e atendente): mapa ao vivo do pedido. */
const props = defineProps<{ orderId: string | number; destination?: LngLat }>()

const POLL_MS = 3000
const STALE_MS = 60_000

const endpoint = `/api/admin/pedidos/${props.orderId}/rastreio`
const { data: company } = await useFetch<Company>('/api/admin/empresa')
const tracking = ref<Tracking | null>(null)
const failed = ref(false)
const mapUnavailable = ref(false)
const now = ref(Date.now())

const toPoint = (value?: { latitude?: number; longitude?: number }): LngLat | undefined =>
  value?.latitude === undefined || value.longitude === undefined
    ? undefined
    : [value.longitude, value.latitude]

async function load() {
  if (document.visibilityState !== 'visible') return
  try {
    const result = await $fetch<Tracking | '' | null>(endpoint)
    tracking.value = result || null
    failed.value = false
  } catch {
    failed.value = true
  }
}
onMounted(load)
useIntervalFn(load, POLL_MS)
useIntervalFn(() => (now.value = Date.now()), 5000)

const active = computed(() => Boolean(tracking.value?.ativo))
const trail = computed(() =>
  (tracking.value?.trilha ?? []).flatMap((p): LngLat[] => {
    const point = toPoint(p)
    return point ? [point] : []
  }),
)
const plannedRoute = computed(() => {
  const points = (tracking.value?.rota ?? []).flatMap((pair): LngLat[] => {
    const [lng, lat] = pair
    return lng === undefined || lat === undefined ? [] : [[lng, lat]]
  })
  return points.length > 1 ? points : undefined
})
const position = computed(() => {
  const point = toPoint(tracking.value?.posicao)
  const at = tracking.value?.posicao?.registradaEm
  return point ? { point, at: at ? Date.parse(at) : Date.now() } : undefined
})
const destination = computed(() => toPoint(tracking.value?.destino) ?? props.destination)
const storePoint = computed(() => toPoint(company.value))
const stale = computed(() => Boolean(position.value && now.value - position.value.at > STALE_MS))
const remaining = computed(() =>
  position.value && destination.value
    ? remainingMeters(position.value.point, plannedRoute.value, destination.value)
    : undefined,
)
</script>

<template>
  <section aria-labelledby="rastreio-titulo" class="space-y-3" data-testid="rastreio-loja">
    <h2 id="rastreio-titulo" class="font-bold">Acompanhar a entrega</h2>
    <template v-if="active">
      <div class="h-80 overflow-hidden rounded-xl border border-[var(--color-border)]">
        <TrackingMap
          v-if="!mapUnavailable"
          :destination="destination"
          :store="storePoint"
          :route="plannedRoute"
          :trail="trail"
          :position="position"
          :active="active && !stale"
          @unavailable="mapUnavailable = true"
        />
        <p
          v-else
          class="grid h-full place-items-center p-6 text-center text-sm text-[var(--color-muted)]"
        >
          Este navegador não consegue mostrar o mapa.
        </p>
      </div>
      <p class="text-sm" aria-live="polite">
        <strong data-testid="rastreio-entregador">{{
          tracking?.entregadorNome ?? 'O entregador'
        }}</strong>
        está com o pedido<span v-if="remaining !== undefined">
          · faltam {{ formatDistance(remaining) }}</span
        >.
      </p>
      <p
        v-if="position"
        class="text-sm text-[var(--color-muted)]"
        data-testid="rastreio-ultima-posicao"
      >
        Última posição às {{ formatTime(position.at) }}.
      </p>
      <p
        v-if="failed || stale || !position"
        class="flex items-start gap-2 text-sm text-[var(--color-muted)]"
        role="status"
      >
        <SignalLowIcon :size="16" aria-hidden="true" />{{
          failed
            ? 'Não foi possível atualizar o mapa agora.'
            : !position
              ? 'Aguardando a primeira posição do entregador…'
              : 'Sem sinal do entregador no momento.'
        }}
      </p>
    </template>
    <p v-else class="text-sm text-[var(--color-muted)]">
      {{
        tracking?.status === 'entregue'
          ? 'Entrega concluída.'
          : tracking?.status === 'devolvida'
            ? 'A entrega foi devolvida à fila.'
            : 'Nenhum entregador saiu com este pedido ainda.'
      }}
    </p>
  </section>
</template>
