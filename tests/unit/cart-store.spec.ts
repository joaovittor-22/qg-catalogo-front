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

describe('carrinho: produto por quilo', () => {
  const banana: CartDraft = {
    ...arroz,
    productId: 3,
    name: 'Banana Prata',
    unitPrice: 8.99,
    measure: { unit: 'KG', step: 500 },
  }
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('soma pelo peso, e o peso conta como um item só', () => {
    const cart = useCartStore()
    cart.setTenant('loja')
    for (let i = 0; i < 3; i++) cart.addItem(banana)
    cart.addItem(arroz)
    expect(cart.lines[0]?.quantity).toBe(3)
    expect(cart.itemCount).toBe(2)
    expect(cart.subtotal).toBeCloseTo(38.49)
  })

  it('se a loja mudou o jeito de vender, recomeça a quantidade', () => {
    const cart = useCartStore()
    cart.setTenant('loja')
    cart.addItem({ ...banana, unitPrice: 4.5, measure: undefined, quantity: 4 })
    cart.addItem(banana)
    expect(cart.lines).toHaveLength(1)
    expect(cart.lines[0]).toMatchObject({ quantity: 1, unitPrice: 8.99, measure: banana.measure })
  })

  it('adicionar de novo atualiza o preço em todas as linhas do produto', () => {
    const cart = useCartStore()
    cart.setTenant('loja-a')
    const coffee: CartDraft = { ...arroz, productId: 7, name: 'Café 500g', unitPrice: 15 }
    cart.addItem({ ...coffee, note: 'bem embalado' })
    cart.addItem({ ...coffee, quantity: 2, wholesale: { price: 13.3, minimum: 3 } })
    expect(cart.subtotal).toBeCloseTo(39.9)
    cart.addItem(coffee)
    expect(cart.subtotal).toBe(60)
  })
})
