import { describe, expect, it } from 'vitest'
import { matchesSearch } from '~/utils/search'

describe('busca sem acento', () => {
  it.each([
    ['Sabão Líquido', 'liquido'],
    ['Sabonete Liquido', 'LÍQUIDO'],
    ['Maçã Gala', 'maca'],
    ['Pão de Forma', ' pao '],
  ])('"%s" é achado por "%s"', (text, search) => {
    expect(matchesSearch(text, search)).toBe(true)
  })

  it('não acha o que não existe e aceita busca vazia', () => {
    expect(matchesSearch('Arroz', 'feijão')).toBe(false)
    expect(matchesSearch(undefined, 'x')).toBe(false)
    expect(matchesSearch('Arroz', '')).toBe(true)
  })
})
