import { describe, expect, it } from 'vitest'
import {
  describeDifference,
  findSubstitutes,
  SEARCH_LIMIT,
  SUGGESTED_LIMIT,
} from '~/features/checkout/utils/substitutes'

const names = [
  'Absorvente com Abas 8 Unidades',
  'Algodão em Bolas 50g',
  'Sabonete Líquido Nivea 250ml',
  'Sabonete em Barra Dove 90g',
  'Shampoo Dove 400ml',
]
const options = names.map((nome, index) => ({ produtoId: index + 1, nome }))
const found = (item: string, search: string) =>
  findSubstitutes(options, item, search).items.map((option) => option.nome)

describe('busca de substituto', () => {
  it('sem texto, põe os mais parecidos com o item na frente', () => {
    expect(found('Sabonete em Barra Lux 85g', '').slice(0, 2)).toEqual([
      'Sabonete em Barra Dove 90g',
      'Sabonete Líquido Nivea 250ml',
    ])
  })

  it('acha sem acento e com as palavras em qualquer ordem', () => {
    expect(found('Shampoo', 'liquido sabonete')).toEqual(['Sabonete Líquido Nivea 250ml'])
    expect(found('Shampoo', 'ALGODAO')).toEqual(['Algodão em Bolas 50g'])
    expect(found('Shampoo', 'arroz')).toEqual([])
  })

  it('corta a lista e diz quantos existem', () => {
    const many = Array.from({ length: 50 }, (_, index) => ({ nome: `Café ${index}` }))
    expect(findSubstitutes(many, 'Café', '')).toMatchObject({ total: 50 })
    expect(findSubstitutes(many, 'Café', '').items).toHaveLength(SUGGESTED_LIMIT)
    expect(findSubstitutes(many, 'Café', 'cafe').items).toHaveLength(SEARCH_LIMIT)
  })

  it('diz a diferença de preço em reais', () => {
    expect(describeDifference(2.81)).toMatch(/^R\$\s2,81 a mais$/)
    expect(describeDifference(-18.59)).toMatch(/^R\$\s18,59 a menos$/)
    expect(describeDifference(0)).toBe('mesmo valor')
  })
})
