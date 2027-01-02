import { describe, expect, it } from 'vitest'
import {
  MAX_VIEWED,
  parseViewed,
  suggestViewed,
  withViewed,
} from '~/features/viewed-products/viewed-products'

describe('produtos já vistos', () => {
  it('guarda só os códigos, do mais recente para o mais antigo, sem repetir', () => {
    let text = ''
    for (const id of [5, 1740, 12, 5]) text = withViewed(text, id)
    expect(parseViewed(text)).toEqual([5, 12, 1740])
    expect(text).toMatch(/^[0-9a-z.]+$/)
  })

  it('tem limite, e cabe com folga num cookie', () => {
    let text = ''
    for (let id = 1_000_000; id < 1_000_000 + MAX_VIEWED + 20; id++) text = withViewed(text, id)
    expect(parseViewed(text)).toHaveLength(MAX_VIEWED)
    expect(parseViewed(text)[0]).toBe(1_000_000 + MAX_VIEWED + 19)
    expect(text.length).toBeLessThan(1000)
  })

  it('ignora o que alguém escreveu no cookie', () => {
    expect(parseViewed(undefined)).toEqual([])
    expect(parseViewed('<script>.0.-1.A.1c.zzzzzzzzzzzz.1c')).toEqual([48])
  })

  it('sugere pelo trecho do nome, sem ligar para acento nem para a ordem', () => {
    const products = ['Sabão Líquido Omo 3L', 'Arroz Tipo 1 5kg', 'Sabonete Dove', 'Sal'].map(
      (nome, index) => ({ id: index + 1, nome }),
    )
    const names = (typed: string) => suggestViewed(products, typed).map(({ nome }) => nome)
    expect(names('sab')).toEqual(['Sabão Líquido Omo 3L', 'Sabonete Dove'])
    expect(names('OMO liq')).toEqual(['Sabão Líquido Omo 3L'])
    expect(names('feijão')).toEqual([])
    expect(names('  ')).toEqual([])
    const many = Array.from({ length: 10 }, (_, id) => ({ id, nome: 'Leite' }))
    expect(suggestViewed(many, 'leite')).toHaveLength(6)
  })
})
