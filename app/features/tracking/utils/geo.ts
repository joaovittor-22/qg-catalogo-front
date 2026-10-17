/** Ponto como o mapa usa: [longitude, latitude]. */
export type LngLat = [number, number]

const EARTH_RADIUS_M = 6_371_000
const toRad = (degrees: number) => (degrees * Math.PI) / 180
const toDeg = (radians: number) => (radians * 180) / Math.PI

/** Distância em linha reta (haversine), em metros. */
export function distanceMeters(a: LngLat, b: LngLat): number {
  const lat1 = toRad(a[1])
  const lat2 = toRad(b[1])
  const dLat = lat2 - lat1
  const dLng = toRad(b[0] - a[0])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

/** Direção de `from` para `to`, em graus a partir do norte (0–360). */
export function bearingDegrees(from: LngLat, to: LngLat): number {
  const lat1 = toRad(from[1])
  const lat2 = toRad(to[1])
  const dLng = toRad(to[0] - from[0])
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

export function interpolate(from: LngLat, to: LngLat, progress: number): LngLat {
  const t = Math.min(1, Math.max(0, progress))
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
}

export interface Snap {
  point: LngLat
  /** Distância do ponto original até a rota, em metros. */
  distance: number
  /** Trecho da rota onde o ponto caiu. */
  segment: number
}

/**
 * Ponto da rota mais próximo de `point`. Projeta num plano local, o que é
 * exato o bastante nas distâncias de uma entrega.
 */
export function nearestOnRoute(point: LngLat, route: LngLat[]): Snap | undefined {
  if (route.length < 2) return undefined
  const metersPerLng = (Math.PI / 180) * EARTH_RADIUS_M * Math.cos(toRad(point[1]))
  const metersPerLat = (Math.PI / 180) * EARTH_RADIUS_M
  const project = (p: LngLat): [number, number] => [
    (p[0] - point[0]) * metersPerLng,
    (p[1] - point[1]) * metersPerLat,
  ]
  let best: Snap | undefined
  for (let index = 0; index < route.length - 1; index++) {
    const start = route[index]
    const end = route[index + 1]
    if (!start || !end) continue
    const [ax, ay] = project(start)
    const [bx, by] = project(end)
    const dx = bx - ax
    const dy = by - ay
    const lengthSquared = dx * dx + dy * dy
    // O ponto está na origem do plano: projeta a origem no trecho.
    const t =
      lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, -(ax * dx + ay * dy) / lengthSquared))
    const distance = Math.hypot(ax + dx * t, ay + dy * t)
    if (!best || distance < best.distance)
      best = { point: interpolate(start, end, t), distance, segment: index }
  }
  return best
}

/** Até quantos metros da rota a posição é puxada para cima dela. */
export const SNAP_RADIUS_M = 35
/** Acima disso o salto entre duas leituras não é de uma moto. */
const MAX_SPEED_MS = 42

/**
 * Corrige a posição recebida antes de desenhar:
 *  - descarta saltos impossíveis (leitura ruim do GPS);
 *  - perto da rota planejada, encaixa o ponto na rua — é o que tira a moto
 *    de cima das casas quando o sensor erra alguns metros.
 */
export function correctPosition(
  incoming: LngLat,
  previous: { point: LngLat; at: number } | undefined,
  at: number,
  route: LngLat[] | undefined,
): LngLat | undefined {
  if (previous) {
    const seconds = Math.max(1, (at - previous.at) / 1000)
    if (distanceMeters(previous.point, incoming) / seconds > MAX_SPEED_MS) return undefined
  }
  const snap = route ? nearestOnRoute(incoming, route) : undefined
  return snap && snap.distance <= SNAP_RADIUS_M ? snap.point : incoming
}

/** Quanto falta de rota a partir do ponto mais próximo dela, em metros. */
export function remainingMeters(
  position: LngLat,
  route: LngLat[] | undefined,
  end: LngLat,
): number {
  const snap = route ? nearestOnRoute(position, route) : undefined
  if (!route || !snap || snap.distance > 150) return distanceMeters(position, end)
  let total = distanceMeters(snap.point, route[snap.segment + 1] ?? end)
  for (let index = snap.segment + 1; index < route.length - 1; index++) {
    const start = route[index]
    const next = route[index + 1]
    if (start && next) total += distanceMeters(start, next)
  }
  return total
}

export function formatDistance(meters: number): string {
  if (meters < 950) return `${Math.max(10, Math.round(meters / 10) * 10)} m`
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`
}
