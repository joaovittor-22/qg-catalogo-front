import { describe, expect, it } from 'vitest'
import { daysIn, describeSeason, joinDate, splitDate } from '../../app/features/seasonal/seasonal'

describe('produtos sazonais', () => {
  it('separa e junta dia e mês', () => {
    expect(splitDate('01-15')).toEqual({ month: 1, day: 15 })
    expect(joinDate(12, 1)).toBe('12-01')
    expect([daysIn(2), daysIn(4), daysIn(12)]).toEqual([29, 30, 31])
  })

  it('no mês mais curto, usa o último dia dele', () => {
    expect(joinDate(4, 31)).toBe('04-30')
    expect(joinDate(2, 30)).toBe('02-29')
  })

  it('descreve o período, também o que passa pela virada do ano', () => {
    expect(describeSeason({ inicio: '12-01', fim: '01-15' })).toBe(
      'Aparece de 1º de dezembro a 15 de janeiro do ano seguinte, todo ano.',
    )
    expect(describeSeason({ inicio: '03-01', fim: '04-15' })).toBe(
      'Aparece de 1º de março a 15 de abril, todo ano.',
    )
    expect(describeSeason({ inicio: '01-01', fim: '12-31' })).toBe('Aparece o ano todo.')
  })
})
