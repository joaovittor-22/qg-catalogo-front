import { describe, expect, it } from 'vitest'
import {
  fileSize,
  linesProblem,
  linesTotal,
  lineTotal,
  margin,
  purchaseBack,
  type PurchaseLine,
} from '../../app/features/purchasing/purchasing'

const line = (extra: Partial<PurchaseLine> = {}): PurchaseLine => ({
  productId: 1,
  name: 'Arroz',
  unit: 'UNIDADE',
  quantity: 1,
  ...extra,
})

describe('pedido de compra', () => {
  it('soma em centavos, sem o erro do ponto flutuante', () => {
    expect(lineTotal({ quantity: 3, price: 0.1 })).toBe(0.3)
    expect(lineTotal({ quantity: 12.5, price: 4.99 })).toBe(62.38)
    expect(lineTotal({ quantity: 0.35, price: 1.1 })).toBe(0.39)
    expect(lineTotal({ quantity: 5 })).toBe(0)
    expect(lineTotal({ quantity: 2, price: 10, agreed: 9.5 })).toBe(19)
    expect(lineTotal({ quantity: 2, price: 10, agreed: null })).toBe(20)
    expect(linesTotal([line({ quantity: 3, price: 0.1 }), line({ price: 0.2 })])).toBe(0.5)
  })

  it('diz o que falta, com o nome do produto', () => {
    expect(linesProblem([])).toContain('pelo menos um')
    expect(linesProblem([line({ quantity: 0 })])).toContain('quantidade de “Arroz”')
    expect(linesProblem([line({ quantity: Number('') })])).toContain('Arroz')
    expect(linesProblem([line({ quantity: 1.5 })])).toContain('inteira')
    expect(linesProblem([line({ quantity: 1.5, unit: 'KG' })])).toBeUndefined()
  })

  it('margem sobre o preço de venda, negativa quando vende abaixo do custo', () => {
    expect(margin(30, 21)).toEqual({ value: 9, percent: 30 })
    expect(margin(10, 12)).toEqual({ value: -2, percent: -20 })
    expect(margin(30, undefined)).toBeUndefined()
    expect(margin(0, 10)).toBeUndefined()
  })

  it('só volta para um pedido de compra de verdade', () => {
    expect(purchaseBack('novo')).toBe('/admin/compras/novo')
    expect(purchaseBack('12')).toBe('/admin/compras/12')
    for (const value of ['//golpe.test', '../sair', '12/../x', '', undefined, ['12']])
      expect(purchaseBack(value)).toBeUndefined()
  })

  it('tamanho do arquivo', () => {
    expect(fileSize(10)).toBe('1 KB')
    expect(fileSize(2.5 * 1024 * 1024)).toBe('2,5 MB')
  })
})
