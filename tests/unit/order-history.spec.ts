import { describe, expect, it } from 'vitest'
import {
  additionMark,
  decodeOrder,
  encodeOrder,
  type HistoryOrder,
} from '../../shared/order-history'

const order: HistoryOrder = {
  number: 'K7P2QX',
  date: '2026-12-24T13:40:00.000Z',
  items: [
    { productId: 48213, quantity: 2, step: undefined, additions: [] },
    { productId: 9, quantity: 3, step: 250, additions: [] },
    { productId: 77, quantity: 1, step: undefined, additions: [additionMark('Queijo extra')] },
  ],
}

describe('pedido no cookie', () => {
  it('vai e volta igual, sem caractere que o cookie precise escapar', () => {
    const text = encodeOrder(order)
    expect(decodeOrder(order.number, text)).toEqual(order)
    expect(encodeURIComponent(text)).toBe(text)
  })

  it('uma compra de mês, com 75 itens, ocupa menos de 1 KB', () => {
    const items = Array.from({ length: 75 }, (_, index) => ({
      productId: 90_000 + index,
      quantity: 12,
      step: 500,
      additions: [],
    }))
    expect(encodeOrder({ ...order, items }).length).toBeLessThan(1000)
  })

  it.each([
    '',
    'abc',
    '!1.1',
    'abc!',
    'abc!1',
    'abc!0.1',
    'abc!1.zzzz',
    'abc!1.1!2.2',
    'abc!1.1-<script>',
    'zzzzzzzzzzzz!1.1',
    `abc!${Array.from({ length: 201 }, () => '1.1').join('-')}`,
  ])('ignora cookie adulterado: %s', (text) => {
    expect(decodeOrder('K7P2QX', text)).toBeUndefined()
  })

  it('ignora número de pedido fora do formato', () => {
    expect(decodeOrder('../x', encodeOrder(order))).toBeUndefined()
  })

  it('o nome do adicional vira a mesma marca com outra caixa ou espaço', () => {
    expect(additionMark(' QUEIJO Extra ')).toBe(additionMark('Queijo extra'))
    expect(additionMark('Bacon')).not.toBe(additionMark('Queijo extra'))
  })
})
