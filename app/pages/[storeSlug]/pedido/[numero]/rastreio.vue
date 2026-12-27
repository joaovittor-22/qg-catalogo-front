<script setup lang="ts">
import { CircleCheckBigIcon, ClockIcon, MapPinIcon, SignalLowIcon } from '@lucide/vue'
import type { components } from '../../../../../shared/api/generated/schema'
import DeliveryCode from '~/features/delivery/components/DeliveryCode.vue'
import OrderHeader from '~/features/orders/components/OrderHeader.vue'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import { normalizeStatus } from '~/features/orders/utils/status'
import TrackingMap from '~/features/tracking/components/TrackingMap.client.vue'
import {
  correctPosition,
  formatDistance,
  remainingMeters,
  type LngLat,
} from '~/features/tracking/utils/geo'

type Tracking = components['schemas']['RastreioResponse']
type OrderView = components['schemas']['AcompanhamentoResponse'] & { linkToken?: string }

/** De quanto em quanto tempo o mapa busca posições novas. */
const POLL_MS = 2000
/** Sem leitura nova por esse tempo, avisa que o sinal caiu. */
const STALE_MS = 60_000
/** Buscas seguidas sem resposta até avisar que o mapa não está atualizando. */
const MAX_FAILED_POLLS = 3
/** Leituras descartadas em sequência até a posição atual virar a referência. */
const MAX_REJECTED = 3
/** Velocidade usada na previsão quando o app não informou a da rota. */
const FALLBACK_SPEED_MS = 6.5

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const orderNumber = String(route.params.numero).toUpperCase()
const linkToken = typeof route.query.t === 'string' ? route.query.t : undefined
const tokenQuery = linkToken ? { t: linkToken } : {}
const endpoint = `/api/storefront/${encodeURIComponent(slug)}/orders/${orderNumber}`
const detailsPath = { path: `/${slug}/pedido/${orderNumber}`, query: tokenQuery }

const {
  data: order,
  status: loadStatus,
  error,
  refresh,
} = useFetch<OrderView>(endpoint, { query: tokenQuery, server: false, lazy: true })

useHead({ title: `Rastreio do pedido #${orderNumber} — ${BRAND}` })

const trail = ref<LngLat[]>([])
const plannedRoute = ref<LngLat[]>()
const position = ref<{ point: LngLat; at: number }>()
const courierName = ref<string>()
const speed = ref(FALLBACK_SPEED_MS)
const active = ref(false)
const finished = ref(false)
const mapUnavailable = ref(false)
const failedPolls = ref(0)
const now = ref(Date.now())
let lastId: number | undefined
let routeStamp: string | undefined
let lastAccepted: { point: LngLat; at: number } | undefined
let rejectedInARow = 0

const toPoint = (value?: { latitude?: number; longitude?: number }): LngLat | undefined =>
  value?.latitude === undefined || value.longitude === undefined
    ? undefined
    : [value.longitude, value.latitude]

const destination = computed(() => toPoint(order.value?.rastreio?.destino))
const store = computed(() => toPoint(order.value?.loja))
const remaining = computed(() =>
  position.value && destination.value
    ? remainingMeters(position.value.point, plannedRoute.value, destination.value)
    : undefined,
)
const etaMinutes = computed(() =>
  remaining.value === undefined
    ? undefined
    : Math.max(1, Math.round(remaining.value / speed.value / 60)),
)
const stale = computed(() => Boolean(position.value && now.value - position.value.at > STALE_MS))

function readRoute(tracking: Tracking) {
  routeStamp = tracking.rotaAtualizadaEm
  const points = (tracking.rota ?? []).flatMap((pair): LngLat[] => {
    const [lng, lat] = pair
    return lng === undefined || lat === undefined ? [] : [[lng, lat]]
  })
  plannedRoute.value = points.length > 1 ? points : undefined
  if (tracking.rotaDistanciaM && tracking.rotaDuracaoS)
    speed.value = Math.max(2, tracking.rotaDistanciaM / tracking.rotaDuracaoS)
}

/** Junta as leituras novas, já corrigidas, ao caminho desenhado. */
function ingest(tracking: Tracking) {
  courierName.value = tracking.entregadorNome
  active.value = Boolean(tracking.ativo)
  const accepted: LngLat[] = []
  for (const reading of tracking.trilha ?? []) {
    const raw = toPoint(reading)
    if (!raw || reading.id === undefined || (lastId !== undefined && reading.id <= lastId)) continue
    lastId = reading.id
    const at = reading.registradaEm ? Date.parse(reading.registradaEm) : Date.now()
    let corrected = correctPosition(raw, lastAccepted, at, plannedRoute.value)
    if (!corrected) {
      // Uma leitura fora da curva é descartada. Várias seguidas indicam que a
      // errada era a referência: recomeça a partir da leitura atual.
      if (++rejectedInARow < MAX_REJECTED) continue
      corrected = correctPosition(raw, undefined, at, plannedRoute.value) ?? raw
    }
    rejectedInARow = 0
    lastAccepted = { point: corrected, at }
    accepted.push(corrected)
  }
  if (accepted.length) trail.value.push(...accepted)
  if (lastAccepted && lastAccepted !== position.value) position.value = { ...lastAccepted }
}

function finish() {
  if (finished.value) return
  finished.value = true
  active.value = false
  // Mostra "Pedido finalizado" por um instante e volta para os detalhes.
  setTimeout(() => navigateTo(detailsPath, { replace: true }), 2800)
}

watch(
  order,
  (value) => {
    const tracking = value?.rastreio
    if (!value) return
    if (!tracking?.ativo) {
      if (normalizeStatus(value.status) === 'concluido' || tracking?.status === 'entregue') finish()
      return
    }
    readRoute(tracking)
    ingest(tracking)
  },
  { immediate: true },
)

async function poll() {
  if (finished.value || !order.value || document.visibilityState !== 'visible') return
  try {
    // O nome não leva "tracking": bloqueadores de rastreamento cortam essas URLs.
    const tracking = await $fetch<Tracking | null>(`${endpoint}/posicao`, {
      query: { ...tokenQuery, ...(lastId ? { aposId: lastId } : {}) },
    })
    failedPolls.value = 0
    if (!tracking) {
      // Corrida ainda não começou (ou foi devolvida): confere o pedido de novo.
      if (active.value) await refresh()
      active.value = false
      return
    }
    if (!tracking.ativo) {
      if (tracking.status === 'entregue') finish()
      else await refresh()
      return
    }
    if (!active.value || tracking.rotaAtualizadaEm !== routeStamp) {
      // Corrida começou agora ou o app recalculou o caminho: busca tudo.
      await refresh()
      return
    }
    ingest(tracking)
  } catch {
    // Falha de rede: mantém o que já está no mapa e tenta no próximo ciclo.
    failedPolls.value++
  }
}

useIntervalFn(poll, POLL_MS)
useIntervalFn(() => (now.value = Date.now()), 5000)
</script>

<template>
  <div class="tracking-page">
    <OrderHeader
      eyebrow="Acompanhando a entrega"
      :title="`Pedido #${orderNumber}`"
      :home-to="`/${slug}`"
      :store-name="order?.loja?.nome"
      :logo-url="order?.loja?.logoUrl"
      back-label="Voltar aos detalhes do pedido"
      @back="navigateTo(detailsPath)"
    />

    <StorefrontSkeleton v-if="!order && loadStatus !== 'error'" class="mt-5" />
    <ErrorState
      v-else-if="error || !order"
      class="mt-5"
      title="Não encontramos este pedido"
      description="Confira se o link está completo."
      @retry="refresh"
    />

    <div v-else-if="finished" class="finished" role="status">
      <CircleCheckBigIcon :size="56" aria-hidden="true" />
      <h2 class="font-[var(--font-display)] text-2xl font-bold">Pedido finalizado</h2>
      <p class="text-sm text-[var(--color-muted)]">
        Entrega concluída. Abrindo os detalhes do pedido…
      </p>
      <NuxtLink :to="detailsPath"
        ><UiButton variant="outline">Ver detalhes agora</UiButton></NuxtLink
      >
    </div>

    <EmptyState
      v-else-if="!active"
      class="mt-5"
      title="O entregador ainda não saiu"
      description="Assim que a entrega começar, o mapa aparece aqui sozinho."
    >
      <NuxtLink :to="detailsPath"
        ><UiButton variant="outline">Ver detalhes do pedido</UiButton></NuxtLink
      >
    </EmptyState>

    <template v-else>
      <div class="map-area">
        <TrackingMap
          v-if="!mapUnavailable"
          :destination="destination"
          :store="store"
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
          Este navegador não consegue mostrar o mapa, mas a entrega continua sendo acompanhada
          abaixo.
        </p>
      </div>

      <UiCard class="status-card">
        <p class="eyebrow">A caminho</p>
        <h2 class="mt-1 font-[var(--font-display)] text-xl font-bold" aria-live="polite">
          {{ courierName ?? 'O entregador' }} está levando seu pedido
        </h2>
        <dl class="mt-3 grid grid-cols-2 gap-3">
          <div class="metric">
            <dt><ClockIcon :size="14" aria-hidden="true" />Previsão</dt>
            <dd>{{ etaMinutes === undefined ? '—' : `~${etaMinutes} min` }}</dd>
          </div>
          <div class="metric">
            <dt><MapPinIcon :size="14" aria-hidden="true" />Distância</dt>
            <dd>{{ remaining === undefined ? '—' : formatDistance(remaining) }}</dd>
          </div>
        </dl>
        <p v-if="failedPolls >= MAX_FAILED_POLLS" class="stale mt-3" role="status">
          <SignalLowIcon :size="16" aria-hidden="true" />Não estamos conseguindo atualizar o mapa.
          Confira sua conexão ou desative bloqueadores de anúncio e de rastreamento para este site.
        </p>
        <p v-else-if="!position" class="mt-3 text-sm text-[var(--color-muted)]" role="status">
          Aguardando a primeira posição do entregador…
        </p>
        <p v-else-if="stale" class="stale mt-3" role="status">
          <SignalLowIcon :size="16" aria-hidden="true" />Sem sinal do entregador no momento. O mapa
          volta a atualizar quando a conexão dele retornar.
        </p>
        <p v-if="order.enderecoResumo" class="mt-3 break-words text-sm text-[var(--color-muted)]">
          Entrega em {{ order.enderecoResumo }}
        </p>
      </UiCard>
      <DeliveryCode v-if="order.codigoEntrega" class="mt-4" :code="order.codigoEntrega" />
    </template>
  </div>
</template>

<style scoped>
.tracking-page {
  padding-bottom: calc(var(--space-8) + var(--safe-bottom));
}
.map-area {
  height: min(58dvh, 32rem);
  margin-inline: calc(var(--gutter-mobile) * -1);
  overflow: hidden;
  border-bottom: 1px solid var(--color-border);
}
.status-card {
  position: relative;
  z-index: 3;
  margin-top: calc(var(--space-6) * -1);
  box-shadow: var(--shadow-lg);
}
.metric {
  border-radius: var(--radius-md);
  padding: var(--space-3);
  background: var(--color-surface-muted);
}
.metric dt {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--color-muted);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}
.metric dd {
  margin-top: 0.15rem;
  font: 800 var(--text-xl) / 1.1 var(--font-display);
}
.stale {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  background: color-mix(in srgb, var(--color-warning), white 88%);
  font-size: var(--text-sm);
}
.finished {
  display: grid;
  min-height: 60dvh;
  place-content: center;
  justify-items: center;
  gap: var(--space-3);
  color: var(--color-success);
  text-align: center;
}
.finished h2,
.finished p {
  color: var(--color-foreground);
}
.finished p {
  color: var(--color-muted);
}
@media (min-width: 640px) {
  .map-area {
    margin-inline: calc(var(--gutter-desktop) * -1);
  }
}
</style>
