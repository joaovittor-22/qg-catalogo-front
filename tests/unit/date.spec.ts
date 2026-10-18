import { describe, expect, it } from 'vitest'
import { formatDate } from '~/utils/date'

describe('formatDate', () => {
  it('data sem hora não volta um dia no fuso do Brasil', () => {
    expect(formatDate('2026-11-18')).toBe('18/11/2026')
    expect(formatDate('2027-01-01')).toBe('01/01/2027')
  })

  it('data com hora segue o fuso do navegador; valor inválido fica vazio', () => {
    expect(formatDate('2026-11-18T15:00:00-03:00')).toMatch(/18\/11\/2026/)
    expect(formatDate('nada')).toBe('')
  })
})
