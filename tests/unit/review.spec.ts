import { beforeEach, describe, expect, it } from 'vitest'
import { addPrices, endOfDay, parsePrices } from '~/features/review/utils/price-memory'
import {
  foundProductId,
  readReviewDraft,
  reviewTotal,
  saveReviewDraft,
  type ReviewItem,
} from '~/features/review/utils/review'

const arroz: ReviewItem = {
  id: 1,
  produtoId: 10,
  nome: 'Arroz',
  qtd: 3,
  substitutoProdutoId: 11,
  substitutoNome: 'Arroz integral',
}
const cafe: ReviewItem = { id: 2, produtoId: 20, nome: 'Café', qtd: 1 }

describe('preços do dia', () => {
  it('guarda, atualiza e lê de volta, com o mais novo primeiro', () => {
    const first = addPrices('', [{ productId: 10, price: 27.9 }])
    const second = addPrices(first, [
      { productId: 20, price: 0.1 },
      { productId: 10, price: 28 },
    ])
    expect(second).toBe('20-10.10-2800')
    expect(parsePrices(second).get(10)).toBe(28)
  })

  it('ignora cookie estragado e cabe no limite do navegador', () => {
    expect(parsePrices('x.1-.2-abc.<b>.3-0').size).toBe(0)
    expect(parsePrices(undefined).size).toBe(0)
    const many = Array.from({ length: 400 }, (_, i) => ({ productId: 100000 + i, price: 1234.56 }))
    expect(addPrices('', many).length).toBeLessThan(3500)
  })

  it('vence à meia-noite', () => {
    expect(endOfDay(new Date(2026, 11, 31, 22, 0))).toEqual(new Date(2027, 0, 1))
  })
})

describe('conferência', () => {
  beforeEach(() => localStorage.clear())

  it('soma só o encontrado com preço, sem erro de centavos', () => {
    expect(
      reviewTotal([arroz, cafe], {
        1: { status: 'substituto', price: 0.1 },
        2: { status: 'nao_encontrado', price: 9 },
      }),
    ).toEqual({ total: 0.3, priced: 1, complete: true })
    expect(
      reviewTotal([arroz, cafe], {
        1: { status: 'encontrado', price: 2 },
        2: { status: 'encontrado' },
      }),
    ).toEqual({ total: 6, priced: 1, complete: false })
  })

  it('o similar conta no total, mas o preço não é guardado para outro pedido', () => {
    const aceita: ReviewItem = { ...cafe, preferenciaFalta: 'similar' }
    expect(reviewTotal([aceita], { 2: { status: 'similar', price: 8 } }).total).toBe(8)
    expect(foundProductId(aceita, { status: 'similar' })).toBeUndefined()
    saveReviewDraft('loja', 'K7M2P9', { 2: { status: 'similar', price: 8 } })
    expect(readReviewDraft('loja', 'K7M2P9', [aceita])[2]?.status).toBe('similar')
    // O cliente mudou para reembolso: a marcação antiga não vale mais.
    expect(readReviewDraft('loja', 'K7M2P9', [cafe])).toEqual({})
  })

  it('item por quilo: o total sai do preço do kg, e o do substituto não é guardado', () => {
    const banana: ReviewItem = { ...arroz, unidadeVenda: 'KG', passo: 500 }
    expect(reviewTotal([banana], { 1: { status: 'encontrado', price: 7.99 } }).total).toBe(11.99)
    expect(foundProductId(banana, { status: 'encontrado' })).toBe(10)
    expect(foundProductId(banana, { status: 'substituto' })).toBeUndefined()
  })

  it('o preço é do produto encontrado: o pedido ou o substituto', () => {
    expect(foundProductId(arroz, { status: 'encontrado' })).toBe(10)
    expect(foundProductId(arroz, { status: 'substituto' })).toBe(11)
    expect(foundProductId(arroz, { status: 'nao_encontrado' })).toBeUndefined()
  })

  it('o rascunho volta só para os itens que ainda existem', () => {
    saveReviewDraft('loja', 'ABC234', {
      1: { status: 'substituto', price: 5 },
      2: { status: 'substituto' },
      9: { status: 'encontrado' },
    })
    expect(readReviewDraft('loja', 'ABC234', [arroz, cafe])).toEqual({
      1: { status: 'substituto', price: 5 },
    })
    expect(readReviewDraft('loja', 'OUTRO2', [arroz])).toEqual({})
    localStorage.setItem('conferencias:loja', '{{')
    expect(readReviewDraft('loja', 'ABC234', [arroz])).toEqual({})
  })
})
