import { describe, expect, it } from 'vitest'
import {
  cartStorageKey,
  cartTotal,
  createLineId,
  lineTotal,
} from '../../app/features/cart/utils/cart'
import type { CartDraft, CartLine } from '../../app/features/cart/types'

const draft: CartDraft = {
  productId: 42,
  name: 'Bacon Crocante',
  unitPrice: 38.9,
  quantity: 2,
  additions: [
    { id: 2, name: 'Cheddar', price: 4 },
    { id: 1, name: 'Bacon', price: 6 },
  ],
  note: 'Sem cebola',
  missingPreference: 'reembolsar',
}

describe('cart utils', () => {
  it('isola a persistência por loja', () => {
    expect(cartStorageKey(' Loja-A ')).toBe('cart:loja-a')
    expect(cartStorageKey('loja-b')).not.toBe(cartStorageKey('loja-a'))
  })

  it('gera identidade estável e sensível à customização', () => {
    const reordered = { ...draft, additions: [...draft.additions].reverse() }
    expect(createLineId(reordered)).toBe(createLineId(draft))
    expect(createLineId({ ...draft, note: 'Bem passado' })).not.toBe(createLineId(draft))
  })

  it('soma produto, adicionais e quantidade', () => {
    const line: CartLine = { ...draft, lineId: createLineId(draft) }
    expect(lineTotal(line)).toBeCloseTo(97.8)
    expect(cartTotal([line, { ...line, quantity: 1 }])).toBeCloseTo(146.7)
  })
})
