import { describe, expect, it } from 'vitest'
import type { CartDraft } from '~/features/cart/types'
import { cartTotal, createLineId, draftOf, lineTotal } from '~/features/cart/utils/cart'
import { productSchema } from '~/features/products/schemas/product'
import { wholesaleFrom, wholesaleMissing, wholesaleOf } from '~/features/products/utils/wholesale'

const coffee = { id: 7, nome: 'Café', precoEfetivo: 14.31, precoAtacado: 13.3, atacadoMinimo: 3 }
const line = (draft: CartDraft) => ({ ...draft, lineId: createLineId(draft) })

describe('preço de atacado', () => {
  it('vale para todas as unidades quando chega ao mínimo', () => {
    expect(lineTotal(draftOf(coffee, 2))).toBeCloseTo(28.62)
    expect(lineTotal(draftOf(coffee, 3))).toBeCloseTo(39.9)
  })

  it('soma as linhas do mesmo produto, e o adicional mantém o preço dele', () => {
    const plain = line(draftOf(coffee, 2))
    const ground = line({
      ...draftOf(coffee, 1),
      additions: [{ id: 1, name: 'Moído na hora', price: 1 }],
    })
    expect(cartTotal([plain, ground])).toBeCloseTo(40.9)
    expect(cartTotal([plain, { ...ground, productId: 8 }])).toBeCloseTo(28.62 + 15.31)
  })

  it('no peso, conta os toques: 3 de 500 g são 1,5 kg', () => {
    const potato = {
      id: 9,
      precoEfetivo: 10,
      precoAtacado: 8,
      atacadoMinimo: 3,
      unidadeVenda: 'KG' as const,
      passo: 500,
    }
    expect(lineTotal(draftOf(potato, 2))).toBe(10)
    expect(lineTotal(draftOf(potato, 3))).toBe(12)
    expect(wholesaleFrom(3, { unit: 'KG', step: 500 })).toBe('a partir de 1,5 kg')
    expect(wholesaleMissing(3, 1, { unit: 'KG', step: 500 })).toBe('mais 1 kg')
  })

  it('descreve o mínimo por unidade e só o que falta', () => {
    expect(wholesaleFrom(3)).toBe('a partir da 3ª un.')
    expect(wholesaleMissing(3, 1)).toBe('mais 2 un.')
    expect(wholesaleMissing(3, 3)).toBe('')
  })

  it('produto sem atacado e sacola antiga seguem no preço unitário', () => {
    expect(wholesaleOf({ precoAtacado: undefined, atacadoMinimo: undefined })).toBeUndefined()
    expect(lineTotal({ unitPrice: 5, quantity: 10, additions: [] })).toBe(50)
  })
})

describe('atacado no cadastro', () => {
  const form = {
    nome: 'Café',
    categoriaId: 1,
    preco: 14.31,
    ativo: true,
    destaque: false,
    soReembolso: false,
    unidadeVenda: 'UNIDADE',
    adicionais: [],
  }
  const problem = (extra: object) =>
    productSchema
      .safeParse({ ...form, ...extra })
      .error?.issues.find((issue) => issue.path[0] === 'precoAtacado')?.message

  it('aceita os dois campos ou nenhum; preço apagado (zero) é nenhum', () => {
    expect(problem({})).toBeUndefined()
    expect(problem({ precoAtacado: 13.3, atacadoMinimo: 3 })).toBeUndefined()
    expect(productSchema.parse({ ...form, precoAtacado: 0 }).precoAtacado).toBeUndefined()
    expect(problem({ precoAtacado: 13.3 })).toContain('a partir de quantas')
    expect(problem({ precoAtacado: 0, atacadoMinimo: 3 })).toContain('a partir de quantas')
  })

  it('recusa atacado sem vantagem e mínimo estranho', () => {
    expect(problem({ precoAtacado: 14.31, atacadoMinimo: 3 })).toContain('menor')
    expect(problem({ precoAtacado: 13, precoPromocional: 12, atacadoMinimo: 3 })).toContain('menor')
    for (const atacadoMinimo of [1, 2.5, 1000])
      expect(problem({ precoAtacado: 13, atacadoMinimo })).toContain('de 2 a 999')
  })
})
