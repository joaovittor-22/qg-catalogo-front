import { describe, expect, it } from 'vitest'
import { formatDate, formatNextOpening } from '~/utils/date'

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

describe('formatNextOpening', () => {
  // 19/10/2026 10:00 em Brasília (segunda-feira).
  const agora = new Date('2026-10-19T13:00:00Z')

  it('diz hoje, amanhã ou o dia da semana, no relógio da loja', () => {
    expect(formatNextOpening('2026-10-19T18:00:00-03:00', agora)).toBe('hoje às 18:00')
    expect(formatNextOpening('2026-10-20T08:00:00-03:00', agora)).toBe('amanhã às 08:00')
    expect(formatNextOpening('2026-10-21T08:30:00-03:00', agora)).toBe('quarta às 08:30')
    expect(formatNextOpening('2026-10-30T08:00:00-03:00', agora)).toBe('30/10 às 08:00')
  })

  it('o "hoje" é o da loja, não o de quem olha', () => {
    // 23:30 em Rio Branco (UTC-5) já é dia 20 em UTC: para a loja ainda é dia 19.
    const noite = new Date('2026-10-20T04:30:00Z')
    expect(formatNextOpening('2026-10-20T08:00:00-05:00', noite)).toBe('amanhã às 08:00')
  })

  it('valor estranho fica vazio', () => {
    expect(formatNextOpening('amanhã')).toBe('')
  })
})
