import { describe, expect, it } from 'vitest'
import { pixDeadline } from '~/features/billing/utils/pix'

describe('pixDeadline', () => {
  const now = Date.parse('2026-10-18T22:00:00-03:00')

  it('Pix da contratação (30 min): contagem regressiva', () => {
    expect(pixDeadline('2026-10-18T22:29:41-03:00', now)).toEqual({
      label: 'Expira em',
      value: '29:41',
    })
    expect(pixDeadline('2026-10-18T21:00:00-03:00', now)).toEqual({
      label: 'Expira em',
      value: '00:00',
    })
  })

  it('Pix da renovação (dias): data e hora em que deixa de valer', () => {
    const r = pixDeadline('2026-10-26T23:59:59-03:00', now)
    expect(r?.label).toBe('Vale até')
    expect(r?.value).toMatch(/^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/)
  })

  it('sem prazo ou prazo inválido: nada', () => {
    expect(pixDeadline(undefined, now)).toBeNull()
    expect(pixDeadline('amanhã', now)).toBeNull()
  })
})
