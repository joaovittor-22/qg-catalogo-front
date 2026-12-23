import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'
import { useCartStore } from '~/features/cart/stores/cart'
import type { CartDraft } from '~/features/cart/types'

// O Nuxt importa sozinho; no teste isolado, é preciso dar ao store.
vi.stubGlobal('ref', ref)
vi.stubGlobal('computed', computed)

const arroz: CartDraft = {
  productId: 1,
  name: 'Arroz 5kg',
  unitPrice: 25,
  quantity: 1,
  additions: [],
  note: '',
  missingPreference: 'reembolsar',
}
const salgados: CartDraft = {
  ...arroz,
  productId: 2,
  name: 'Salgados Sortidos 500g',
  refundOnly: true,
}

describe('carrinho: produto só com reembolso', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('não aceita substituto nem similar, um a um ou em todos', () => {
    const cart = useCartStore()
    cart.setTenant('loja')
    cart.addItem(arroz)
    cart.addItem(salgados)
    const linha = (id: number) => cart.lines.find((line) => line.productId === id)!

    cart.setPreference(linha(2).lineId, 'similar')
    cart.setPreference(linha(2).lineId, 'substituir', { id: 1, name: 'Arroz 5kg' })
    expect(linha(2).missingPreference).toBe('reembolsar')
    expect(linha(2).substituteProductId).toBeUndefined()

    cart.setAllPreferences('similar')
    expect(linha(1).missingPreference).toBe('similar')
    expect(linha(2).missingPreference).toBe('reembolsar')
  })

  it('item já na sacola passa a seguir a regra quando é adicionado de novo', () => {
    const cart = useCartStore()
    cart.setTenant('loja')
    cart.addItem({ ...salgados, refundOnly: false })
    cart.setPreference(cart.lines[0]!.lineId, 'substituir', { id: 1, name: 'Arroz 5kg' })
    cart.addItem(salgados)
    expect(cart.lines).toHaveLength(1)
    expect(cart.lines[0]).toMatchObject({ quantity: 2, missingPreference: 'reembolsar' })
    expect(cart.lines[0]!.substituteProductId).toBeUndefined()
  })
})
