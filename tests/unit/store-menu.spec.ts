import { describe, expect, it } from 'vitest'
import { parseFavorites, toggleFavorite, MAX_FAVORITES } from '~/features/favorites/favorites'
import { describeCount, formatAverage, starShares } from '~/features/ratings/ratings'
import {
  instagramHandle,
  storeAddress,
  storeWeekday,
  weekHours,
} from '~/features/store-menu/store-menu'

describe('horários da loja', () => {
  // 23:30 de sexta em Brasília: em UTC já é sábado.
  const friday = new Date('2026-12-26T02:30:00Z')

  it('o "hoje" é o da loja, não o de quem olha', () => {
    expect(storeWeekday('America/Sao_Paulo', friday)).toBe(5)
    expect(storeWeekday('UTC', friday)).toBe(6)
    expect(storeWeekday('Lugar/Nenhum', friday)).toBeGreaterThan(0)
  })

  it('mostra os sete dias; dia sem horário fica fechado', () => {
    const week = weekHours(
      {
        fuso: 'America/Sao_Paulo',
        horarios: [
          { diaSemana: 5, aberto: true, abreAs: '08:00:00', fechaAs: '21:00:00' },
          { diaSemana: 6, aberto: false, abreAs: '08:00:00', fechaAs: '12:00:00' },
        ],
      },
      friday,
    )
    expect(week).toHaveLength(7)
    expect(week[4]).toEqual({ day: 5, label: 'Sexta', hours: '08:00 às 21:00', today: true })
    expect(week.filter((day) => day.hours === 'Fechada')).toHaveLength(6)
    expect(weekHours({}, friday)).toEqual([])
  })
})

describe('perfil da loja', () => {
  it('monta o endereço só com o que existe', () => {
    expect(storeAddress({ rua: 'Avenida T-7', numero: '371', cidade: 'Goiânia', uf: 'GO' })).toBe(
      'Avenida T-7, 371 · Goiânia/GO',
    )
    expect(storeAddress({ cidade: 'Goiânia' })).toBe('')
  })

  it('aceita o Instagram de qualquer jeito e recusa o que não é perfil', () => {
    for (const value of ['@loja.x', 'loja.x', 'https://www.instagram.com/loja.x/?hl=pt'])
      expect(instagramHandle(value)).toBe('loja.x')
    for (const value of ['', undefined, 'javascript:alert(1)', 'https://evil.test/loja', 'a b'])
      expect(instagramHandle(value)).toBe('')
  })
})

describe('avaliações', () => {
  it('formata a média e o total', () => {
    expect(formatAverage(4.9)).toBe('4,9')
    expect(formatAverage(5)).toBe('5,0')
    expect(describeCount(1)).toBe('1 avaliação')
    expect(describeCount(1465)).toBe('1.465 avaliações')
  })

  it('divide as notas de 5 a 1, sem dividir por zero', () => {
    expect(starShares([0, 0, 1, 1, 2]).map((share) => share.percent)).toEqual([50, 25, 25, 0, 0])
    expect(starShares().every((share) => share.percent === 0)).toBe(true)
  })
})

describe('lojas favoritas', () => {
  const store = (slug: string) => ({ slug, name: slug })

  it('põe no começo, tira na segunda vez e tem limite', () => {
    const one = toggleFavorite([store('loja-a')], store('loja-b'))
    expect(one.map((item) => item.slug)).toEqual(['loja-b', 'loja-a'])
    expect(toggleFavorite(one, store('loja-b'))).toEqual([store('loja-a')])
    const full = Array.from({ length: MAX_FAVORITES }, (_, index) => store(`loja-${index}`))
    expect(toggleFavorite(full, store('nova'))).toHaveLength(MAX_FAVORITES)
  })

  it('ignora o que não reconhece no aparelho', () => {
    expect(parseFavorites('{')).toEqual([])
    expect(parseFavorites('null')).toEqual([])
    expect(
      parseFavorites(
        JSON.stringify([store('ok-1'), { slug: '../admin', name: 'x' }, null, 3, { slug: 'abc' }]),
      ),
    ).toEqual([store('ok-1')])
  })
})
