import { describe, expect, it } from 'vitest'
import { change, dailyBars, halfHourPeaks, percent } from '../../app/features/platform/series'
import { isShopping } from '../../app/features/usage/usage'

describe('contagem de uso', () => {
  it('não conta como visita as páginas do pedido e da conferência', () => {
    expect(isShopping('/mercado')).toBe(true)
    expect(isShopping('/mercado/produto/3')).toBe(true)
    expect(isShopping('/mercado/pedido/K7M2P9')).toBe(false)
    expect(isShopping('/mercado/conferencia/K7M2P9')).toBe(false)
  })
})

describe('séries das análises', () => {
  it('mostra um traço por dia e, em períodos longos, um por mês', () => {
    expect(dailyBars([{ dia: '2026-12-26', value: 3 }])).toEqual([{ label: '26/12', value: 3 }])
    const year = Array.from({ length: 100 }, (_, index) => ({
      dia: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
      value: 1,
    }))
    expect(dailyBars(year)).toEqual([
      { label: 'jan/26', value: 31 },
      { label: 'fev/26', value: 28 },
      { label: 'mar/26', value: 31 },
      { label: 'abr/26', value: 10 },
    ])
  })

  it('guarda o pico de cada meia hora', () => {
    const points = [
      { em: '2026-12-26T10:05:00+00:00', value: 20 },
      { em: '2026-12-26T10:20:00+00:00', value: 95 },
      { em: '2026-12-26T10:35:00+00:00', value: 10 },
      { em: '2026-12-26T10:40:00+00:00' },
    ]
    expect(halfHourPeaks(points, (date) => date.toISOString().slice(11, 16))).toEqual([
      { label: '10:00', value: 95 },
      { label: '10:30', value: 10 },
    ])
  })

  it('compara com o período anterior só quando há com o que comparar', () => {
    expect(change(15, 10)).toBe('+50%')
    expect(change(5, 10)).toBe('-50%')
    expect(change(5, 0)).toBeUndefined()
    expect(percent(1, 4)).toBe('25%')
    expect(percent(0, 0)).toBe('—')
  })
})
