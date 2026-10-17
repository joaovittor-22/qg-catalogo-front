<script setup lang="ts">
import type { GeoJSONSource, Map as MapLibreMap, Marker } from 'maplibre-gl'
import { LocateFixedIcon, MapPinIcon, StoreIcon } from '@lucide/vue'
import { bearingDegrees, interpolate, type LngLat } from '../utils/geo'
import { buildMapStyle } from '../utils/map-style'
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  destination?: LngLat
  store?: LngLat
  /** Rota planejada pelo app do entregador. */
  route?: LngLat[]
  /** Caminho já percorrido, em ordem. */
  trail: LngLat[]
  /** Posição já corrigida; `at` é o instante da leitura (ms). */
  position?: { point: LngLat; at: number }
  active: boolean
}>()
const emit = defineEmits<{ unavailable: [] }>()

const config = useRuntimeConfig()
const reducedMotion = usePreferredReducedMotion()
const container = ref<HTMLDivElement>()
const riderEl = ref<HTMLDivElement>()
const riderIcon = ref<HTMLDivElement>()
const destinationEl = ref<HTMLDivElement>()
const storeEl = ref<HTMLDivElement>()
const following = ref(true)
const ready = ref(false)

let map: MapLibreMap | undefined
let riderMarker: Marker | undefined
let createMarker:
  ((element: HTMLElement, at: LngLat, anchor: 'center' | 'bottom') => Marker) | undefined
let frame = 0
let shown: LngLat | undefined
let facingLeft = false

const emptyLine = (coordinates: LngLat[]) =>
  ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }) as const

function setLine(id: string, coordinates: LngLat[]) {
  const source = map?.getSource(id) as GeoJSONSource | undefined
  source?.setData(emptyLine(coordinates.length > 1 ? coordinates : []))
}

/** A moto é desenhada de lado: vira para o lado em que está andando. */
function face(from: LngLat, to: LngLat) {
  const bearing = bearingDegrees(from, to)
  // Quase na vertical, mantém o lado atual para não ficar piscando.
  if (bearing > 20 && bearing < 160) facingLeft = false
  else if (bearing > 200 && bearing < 340) facingLeft = true
  if (riderIcon.value) riderIcon.value.style.transform = facingLeft ? 'scaleX(-1)' : ''
}

function placeRider(point: LngLat) {
  shown = point
  if (!map || !createMarker || !riderEl.value) return
  // Onde a moto está desenhada agora: o teste de ponta a ponta confere que ela
  // acompanha cada posição enviada pelo app.
  riderEl.value.dataset.lng = point[0].toFixed(6)
  riderEl.value.dataset.lat = point[1].toFixed(6)
  if (riderMarker) riderMarker.setLngLat(point)
  else riderMarker = createMarker(riderEl.value, point, 'center')
}

/** Leva a moto até a nova posição deslizando, em vez de pular. */
function moveRider(target: LngLat, duration: number) {
  cancelAnimationFrame(frame)
  // Seguindo: a câmera acompanha, sempre com a moto e o destino na tela —
  // o mapa vai se aproximando conforme a entrega chega.
  if (following.value) fitAll(true, target)
  const from = shown
  if (!from || reducedMotion.value === 'reduce' || duration <= 0) {
    if (from) face(from, target)
    placeRider(target)
    return
  }
  face(from, target)
  const startedAt = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / duration)
    placeRider(interpolate(from, target, progress))
    if (progress < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}

function fitAll(animate = true, rider = shown) {
  if (!map) return
  // Inclui de onde a moto está saindo: ela ainda desliza até a posição nova
  // e não pode ficar fora do quadro no meio do caminho.
  const points = [rider, shown, props.destination, rider ? undefined : props.store].filter(
    (point): point is LngLat => Boolean(point),
  )
  if (!points.length) return
  const [first] = points
  if (points.length === 1 && first) {
    map.easeTo({ center: first, zoom: 16, duration: animate ? 900 : 0 })
    return
  }
  const lngs = points.map((point) => point[0])
  const lats = points.map((point) => point[1])
  map.fitBounds(
    [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ],
    // Embaixo sobra mais: o cartão de status cobre a borda do mapa.
    {
      padding: { top: 64, right: 56, bottom: 96, left: 56 },
      maxZoom: 16.5,
      duration: animate ? 900 : 0,
    },
  )
}

function recenter() {
  following.value = true
  fitAll()
}

onMounted(async () => {
  if (!container.value) return
  try {
    const [maplibre, worker] = await Promise.all([
      import('maplibre-gl'),
      import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
    ])
    // O MapLibre procura o worker ao lado do próprio arquivo, que no build
    // vira um chunk com outro nome. Aqui o bundler publica o worker e
    // devolve o endereço certo.
    maplibre.setWorkerUrl(worker.default)
    map = new maplibre.Map({
      container: container.value,
      style: buildMapStyle({
        tilesUrl: config.public.mapTilesUrl,
        glyphsUrl: config.public.mapGlyphsUrl,
      }),
      center: props.position?.point ?? props.destination ?? props.store ?? [-49.25, -16.68],
      zoom: 14.5,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    })
    createMarker = (element, at, anchor) =>
      new maplibre.Marker({ element, anchor }).setLngLat(at).addTo(map as MapLibreMap)
  } catch {
    // Sem WebGL (navegador muito antigo): a tela mostra o texto no lugar.
    emit('unavailable')
    return
  }
  map.touchZoomRotate.disableRotation()
  // Arrastou o mapa: para de seguir a moto até pedir para centralizar.
  map.on('dragstart', () => (following.value = false))
  map.on('load', () => {
    if (!map || !createMarker) return
    map.addSource('rota', { type: 'geojson', data: emptyLine([]) })
    map.addSource('trilha', { type: 'geojson', data: emptyLine([]) })
    const line = { 'line-cap': 'round', 'line-join': 'round' } as const
    map.addLayer({
      id: 'rota-borda',
      type: 'line',
      source: 'rota',
      layout: line,
      paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': 0.9 },
    })
    map.addLayer({
      id: 'rota',
      type: 'line',
      source: 'rota',
      layout: line,
      paint: { 'line-color': '#155c3b', 'line-width': 5 },
    })
    map.addLayer({
      id: 'trilha',
      type: 'line',
      source: 'trilha',
      layout: line,
      paint: { 'line-color': '#e2a93b', 'line-width': 4, 'line-opacity': 0.95 },
    })
    setLine('rota', props.route ?? [])
    setLine('trilha', props.trail)
    if (props.destination && destinationEl.value)
      createMarker(destinationEl.value, props.destination, 'bottom')
    if (props.store && storeEl.value) createMarker(storeEl.value, props.store, 'center')
    if (props.position) placeRider(props.position.point)
    ready.value = true
    fitAll(false)
  })
})

watch(
  () => props.position,
  (next, previous) => {
    if (!next || !ready.value) return
    // Desliza pelo tempo que separou as duas leituras, dentro de limites
    // que mantêm o movimento contínuo sem atrasar demais.
    const elapsed = previous ? next.at - previous.at : 0
    moveRider(next.point, Math.min(3000, Math.max(800, elapsed)))
  },
)
watch(
  () => props.route,
  (route) => ready.value && setLine('rota', route ?? []),
)
watch(
  () => props.trail.length,
  () => ready.value && setLine('trilha', props.trail),
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  map?.remove()
  map = undefined
})
</script>

<template>
  <div class="map-shell">
    <div ref="container" class="map" role="application" aria-label="Mapa com a rota da entrega" />
    <button
      v-if="ready && !following"
      type="button"
      class="recenter"
      aria-label="Centralizar no entregador"
      @click="recenter"
    >
      <LocateFixedIcon :size="20" aria-hidden="true" />
    </button>

    <!-- Os marcadores nascem aqui e o mapa os reposiciona dentro dele. -->
    <div class="marker-stock" aria-hidden="true">
      <div
        ref="riderEl"
        class="rider"
        data-testid="entregador-no-mapa"
        :data-active="active || undefined"
      >
        <span class="rider-pulse" />
        <div ref="riderIcon" class="rider-icon">
          <svg viewBox="0 0 48 48" width="30" height="30" fill="none">
            <rect x="5" y="13" width="13" height="10" rx="2.5" fill="#e2a93b" />
            <path
              d="M11 35 19 23h10l8 12M29 23l4-9h5M19 23h-3"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle cx="11" cy="35" r="5.5" stroke="currentColor" stroke-width="3" fill="#fffdf6" />
            <circle cx="37" cy="35" r="5.5" stroke="currentColor" stroke-width="3" fill="#fffdf6" />
            <circle cx="26" cy="12" r="4" fill="currentColor" />
          </svg>
        </div>
      </div>
      <div ref="destinationEl" class="pin pin-destination"><MapPinIcon :size="20" /></div>
      <div ref="storeEl" class="pin pin-store"><StoreIcon :size="16" /></div>
    </div>
  </div>
</template>

<style scoped>
.map-shell {
  position: relative;
  width: 100%;
  height: 100%;
  background: #f6f2e6;
}
.map {
  position: absolute;
  inset: 0;
}
.marker-stock {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
.recenter {
  position: absolute;
  z-index: 2;
  right: 0.75rem;
  bottom: 2.75rem;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  color: var(--color-primary);
  background: var(--color-surface);
  box-shadow: var(--shadow-md);
}
.rider {
  position: relative;
  display: grid;
  width: 3.25rem;
  height: 3.25rem;
  place-items: center;
}
.rider-icon {
  position: relative;
  display: grid;
  width: 3rem;
  height: 3rem;
  place-items: center;
  border: 3px solid var(--color-primary);
  border-radius: 50%;
  color: var(--color-primary);
  background: var(--color-surface);
  box-shadow: 0 6px 16px rgb(23 38 29 / 0.28);
  transition: transform var(--duration-normal) var(--ease-standard);
}
.rider-pulse {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--color-primary);
  opacity: 0;
}
.rider[data-active] .rider-pulse {
  animation: pulse 2.2s ease-out infinite;
}
.pin {
  display: grid;
  place-items: center;
  color: white;
  box-shadow: 0 4px 12px rgb(23 38 29 / 0.3);
}
.pin-destination {
  width: 2.5rem;
  height: 2.5rem;
  border: 3px solid white;
  border-radius: 50% 50% 50% 0;
  background: var(--color-danger);
  transform: rotate(-45deg);
}
.pin-destination :deep(svg) {
  transform: rotate(45deg);
}
.pin-store {
  width: 2rem;
  height: 2rem;
  border: 2px solid white;
  border-radius: 0.6rem;
  background: var(--color-foreground);
}
@keyframes pulse {
  0% {
    transform: scale(0.85);
    opacity: 0.35;
  }
  100% {
    transform: scale(1.9);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rider[data-active] .rider-pulse {
    animation: none;
  }
  .rider-icon {
    transition: none;
  }
}
</style>
