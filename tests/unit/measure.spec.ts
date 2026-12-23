import { describe, expect, it } from 'vitest'
import { productSchema } from '~/features/products/schemas/product'
import {
  describeItem,
  describeStep,
  formatAmount,
  measureOf,
  measuredTotal,
  priceLabel,
  priceSuffix,
} from '~/features/products/utils/measure'

const kilo = { unit: 'KG', step: 500 } as const

describe('unidade de venda', () => {
  it('faz a mesma conta da API: só o total é arredondado', () => {
    expect(measuredTotal(4.99, 3)).toBe(14.97)
    expect(measuredTotal(8.99, 1, kilo)).toBe(4.5)
    expect(measuredTotal(8.99, 3, kilo)).toBe(13.49)
    expect(measuredTotal(5.9, 2, { unit: 'CEM_GRAMAS', step: 150 })).toBe(17.7)
    expect(measuredTotal(12, 3, { unit: 'LITRO', step: 500 })).toBe(18)
    expect(measuredTotal(7.5, 3, { unit: 'METRO', step: 50 })).toBe(11.25)
  })

  it('escreve a quantidade na maior medida que cabe', () => {
    expect(formatAmount(1, kilo)).toBe('500 g')
    expect(describeItem(3, 'Banana', kilo)).toBe('1,5 kg de Banana')
    expect(formatAmount(1, { unit: 'METRO', step: 50 })).toBe('50 cm')
    expect(formatAmount(2, { unit: 'LITRO', step: 1000 })).toBe('2 L')
    expect(describeItem(2, 'Arroz')).toBe('2× Arroz')
    expect(describeStep(8.99, kilo).replace(/\s/g, ' ')).toBe(
      'O cliente adiciona de 500 g em 500 g: R$ 4,50 por vez.',
    )
  })

  it('sem medida (API antiga, sacola antiga) vale por unidade', () => {
    expect(measureOf({})).toEqual({ unit: 'UNIDADE' })
    expect(measureOf({ unidadeVenda: 'KG' })).toEqual(kilo)
    expect(priceSuffix()).toBe('')
    expect(priceSuffix(kilo)).toBe('/kg')
    expect(priceLabel({ unit: 'CEM_GRAMAS', step: 100 })).toBe('Preço de 100 g')
  })

  it('o cadastro exige quanto entra por vez, menos na venda por unidade', () => {
    const product = {
      nome: 'Banana Prata',
      categoriaId: 1,
      preco: 8.99,
      ativo: true,
      destaque: false,
      soReembolso: false,
      adicionais: [],
    }
    const valid = (unidadeVenda: string, passo?: number) =>
      productSchema.safeParse({ ...product, unidadeVenda, passo }).success
    expect(valid('UNIDADE')).toBe(true)
    expect(valid('KG', 250)).toBe(true)
    for (const step of [undefined, 0, -1, 1.5, 50_001]) expect(valid('KG', step)).toBe(false)
  })
})
