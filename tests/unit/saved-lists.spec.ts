import { describe, expect, it } from 'vitest'
import type { CartLine } from '../../app/features/cart/types'
import {
  describeMissing,
  knownProducts,
  MAX_SAVED_LISTS,
  orderAsList,
  parseSavedLists,
  refreshList,
  withSavedList,
  type SavedLine,
  type SavedList,
} from '../../app/features/saved-lists/saved-lists'
import { mapPool } from '../../app/utils/pool'
import { additionMark } from '../../shared/order-history'

const now = new Date('2026-12-24T12:00:00Z')

function cartLine(productId: number, extra: Partial<CartLine> = {}): CartLine {
  return {
    lineId: String(productId),
    productId,
    name: `Produto ${productId}`,
    unitPrice: 10,
    quantity: 2,
    additions: [],
    note: '',
    missingPreference: 'similar',
    ...extra,
  }
}

function list(lines: SavedLine[]): SavedList {
  return { id: 'a', name: 'A', savedAt: now.toISOString(), source: 'manual', lines }
}

describe('listas salvas', () => {
  it('salva o carrinho e relê do aparelho', () => {
    const lists = withSavedList([], '  Mês  ', [cartLine(1)], now) ?? []
    expect(lists[0]).toMatchObject({ name: 'Mês', lines: [{ productId: 1, quantity: 2 }] })
    expect(parseSavedLists(JSON.stringify(lists))[0]?.lines).toHaveLength(1)
  })

  it('o mesmo nome troca a lista; a de número 21 não entra', () => {
    let lists: SavedList[] = []
    for (let index = 0; index < MAX_SAVED_LISTS; index++)
      lists = withSavedList(lists, `Lista ${index}`, [cartLine(index + 1)], now) ?? []
    expect(withSavedList(lists, 'Mais uma', [cartLine(1)], now)).toBeUndefined()
    const replaced = withSavedList(lists, 'LISTA 3', [cartLine(99)], now)
    expect(replaced).toHaveLength(MAX_SAVED_LISTS)
    expect(replaced?.[0]?.lines[0]?.productId).toBe(99)
  })

  it('ignora o que estiver estragado no aparelho', () => {
    expect(parseSavedLists(null)).toEqual([])
    expect(parseSavedLists('{')).toEqual([])
    expect(parseSavedLists('[{"id":"x"},null,3]')).toEqual([])
  })

  it('conta os produtos conhecidos dos mais repetidos para os menos, com os pedidos', () => {
    const order = orderAsList({
      number: 'K7P2QX',
      date: now.toISOString(),
      items: [2, 3].map((productId) => ({ productId, quantity: 1, additions: [] })),
    })
    expect(order).toMatchObject({ name: 'Pedido K7P2QX', source: 'pedido' })
    const manual = list([1, 2].map((productId) => ({ productId, quantity: 1, additions: [] })))
    expect(knownProducts([manual, order])).toEqual([2, 1, 3])
  })

  it('importa com preço e medida de hoje e avisa o que saiu da loja', () => {
    const current = refreshList(
      list([
        { productId: 1, quantity: 3, additions: [additionMark('Queijo')], note: 'sem sal' },
        { productId: 2, quantity: 4, step: 500, additions: [] },
        { productId: 3, quantity: 5, additions: [], missingPreference: 'similar' },
        { productId: 4, quantity: 1, additions: [], name: 'Sumiu' },
      ]),
      [
        {
          id: 1,
          nome: 'Lanche',
          precoEfetivo: 20,
          adicionais: [
            { id: 7, nome: 'Queijo', preco: 3 },
            { id: 8, nome: 'Bacon', preco: 5 },
          ],
        },
        { id: 2, nome: 'Banana', precoEfetivo: 8, unidadeVenda: 'KG', passo: 500 },
        {
          id: 3,
          nome: 'Queijo',
          precoEfetivo: 40,
          unidadeVenda: 'KG',
          passo: 250,
          soReembolso: true,
        },
      ],
    )
    expect(current.drafts[0]).toMatchObject({
      quantity: 3,
      note: 'sem sal',
      additions: [{ id: 7, name: 'Queijo', price: 3 }],
    })
    expect(current.drafts[1]?.quantity).toBe(4)
    // Era por unidade e virou quilo: 5 unidades não são 5 porções de 250 g.
    expect(current.drafts[2]).toMatchObject({ quantity: 1, missingPreference: 'reembolsar' })
    expect(current.total).toBeCloseTo(3 * 23 + 16 + 10)
    expect(describeMissing(current.missing)).toBe('Não está mais à venda: Sumiu.')
    expect(describeMissing([{ productId: 1, quantity: 1, additions: [] }])).toContain('1 produto')
  })
})

describe('mapPool', () => {
  it('mantém a ordem e nunca passa do limite', async () => {
    let running = 0
    let peak = 0
    const result = await mapPool([5, 1, 3, 2, 4], 2, async (value) => {
      peak = Math.max(peak, ++running)
      await new Promise((resolve) => setTimeout(resolve, value))
      running--
      return value * 2
    })
    expect(result).toEqual([10, 2, 6, 4, 8])
    expect(peak).toBe(2)
  })
})
