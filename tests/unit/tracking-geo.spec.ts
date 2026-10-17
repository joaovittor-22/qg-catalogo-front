import { describe, expect, it } from 'vitest'
import {
  bearingDegrees,
  correctPosition,
  distanceMeters,
  formatDistance,
  nearestOnRoute,
  remainingMeters,
  type LngLat,
} from '../../app/features/tracking/utils/geo'

// Uma rua reta de ~1,1 km para leste e depois ~1,1 km para o norte.
const route: LngLat[] = [
  [-49.26, -16.69],
  [-49.25, -16.69],
  [-49.25, -16.68],
]

describe('geo do rastreio', () => {
  it('mede distância e direção', () => {
    expect(distanceMeters([-49.26, -16.69], [-49.25, -16.69])).toBeGreaterThan(1050)
    expect(distanceMeters([-49.26, -16.69], [-49.25, -16.69])).toBeLessThan(1080)
    expect(bearingDegrees([-49.26, -16.69], [-49.25, -16.69])).toBeCloseTo(90, 0)
    expect(bearingDegrees([-49.25, -16.69], [-49.25, -16.68])).toBeCloseTo(0, 0)
  })

  it('encaixa na rua o ponto que caiu em cima de uma casa', () => {
    // ~20 m ao sul da rua, no meio do primeiro trecho.
    const drifted: LngLat = [-49.255, -16.69018]
    const snap = nearestOnRoute(drifted, route)
    expect(snap?.segment).toBe(0)
    expect(snap?.distance).toBeGreaterThan(15)
    expect(snap?.distance).toBeLessThan(25)

    const corrected = correctPosition(drifted, undefined, 0, route)
    expect(corrected?.[1]).toBeCloseTo(-16.69, 5)
    expect(corrected?.[0]).toBeCloseTo(-49.255, 4)
  })

  it('não puxa para a rota quem saiu dela de verdade', () => {
    // ~110 m da rua: o entregador pegou outro caminho.
    const away: LngLat = [-49.255, -16.691]
    expect(correctPosition(away, undefined, 0, route)).toEqual(away)
    expect(correctPosition(away, undefined, 0, undefined)).toEqual(away)
  })

  it('descarta salto impossível entre duas leituras', () => {
    const previous = { point: [-49.26, -16.69] as LngLat, at: 0 }
    // 1 km em 4 s seriam 250 m/s.
    expect(correctPosition([-49.25, -16.69], previous, 4000, route)).toBeUndefined()
    // 60 m em 4 s são 54 km/h: aceita.
    expect(correctPosition([-49.25944, -16.69], previous, 4000, route)).toBeDefined()
  })

  it('calcula o que falta pela rota, não em linha reta', () => {
    const end = route[2] as LngLat
    const remaining = remainingMeters([-49.26, -16.69], route, end)
    expect(remaining).toBeGreaterThan(2100)
    expect(remaining).toBeLessThan(2250)
    // Sem rota, vale a linha reta.
    expect(remainingMeters([-49.26, -16.69], undefined, end)).toBeLessThan(1600)
  })

  it('formata distância curta em metros e longa em km', () => {
    expect(formatDistance(4)).toBe('10 m')
    expect(formatDistance(432)).toBe('430 m')
    expect(formatDistance(2350)).toBe('2,4 km')
  })
})
