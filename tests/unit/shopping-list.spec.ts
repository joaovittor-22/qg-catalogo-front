import { describe, expect, it } from 'vitest'
import {
  defaultListForm,
  listFormError,
  shortList,
  summarizeList,
  toCartDrafts,
  toListRequest,
} from '../../app/features/shopping-list/shopping-list'

describe('montador de lista', () => {
  it('manda semanas em dias e só o que a pessoa preencheu', () => {
    expect(toListRequest({ ...defaultListForm(), duration: 2, people: 3 })).toMatchObject({
      dias: 14,
      pessoas: 3,
      marcas: undefined,
      orcamento: undefined,
    })
    expect(
      toListRequest({
        ...defaultListForm(),
        duration: 10,
        unit: 'dias',
        brands: ['Nestlé'],
        budget: 300,
      }),
    ).toMatchObject({ dias: 10, marcas: ['Nestlé'], orcamento: 300 })
  })

  it('confere o formulário antes de enviar', () => {
    const form = defaultListForm()
    expect(listFormError(form)).toBeUndefined()
    expect(listFormError({ ...form, parts: [] })).toContain('categoria')
    expect(listFormError({ ...form, budget: 5 })).toContain('orçamento')
    expect(listFormError({ ...form, budget: 0 })).toBeUndefined()
  })

  it('vira item de carrinho com a medida da venda e quantidade de 1 a 99', () => {
    const drafts = toCartDrafts({
      itens: [
        {
          produto: { id: 1, nome: 'Banana', precoEfetivo: 9, unidadeVenda: 'KG', passo: 500 },
          quantidade: 3,
        },
        { produto: { id: 2, nome: 'Leite', precoEfetivo: 5 }, quantidade: 400 },
        { produto: { nome: 'Sem id' }, quantidade: 1 },
      ],
    })
    expect(drafts).toHaveLength(2)
    expect(drafts[0]).toMatchObject({
      productId: 1,
      quantity: 3,
      measure: { unit: 'KG', step: 500 },
    })
    expect(drafts[1]?.quantity).toBe(99)
  })

  it('conta o que a pessoa precisa saber da lista', () => {
    const summary = summarizeList(
      'mercado',
      { ...defaultListForm(), people: 1 },
      {
        total: 80,
        itens: [
          { produto: { id: 1, nome: 'Alface' }, quantidade: 1, duraDias: 6 },
          { produto: { id: 2, nome: 'Arroz' }, quantidade: 1 },
        ],
        ficouDeFora: ['Queijo'],
        talvezTenha: ['Sal', 'Vinagre'],
        marcasNaoEncontradas: ['Xis'],
      },
    )
    expect(summary).toMatchObject({ title: 'Lista para 1 pessoa por 1 semana', items: 2 })
    expect(summary.notes).toHaveLength(4)
    expect(summary.notes[0]).toContain('Alface')
    expect(summarizeList('mercado', defaultListForm(), {}).notes).toEqual([])
  })

  it('resume nomes demais', () => {
    expect(shortList(['a'])).toBe('a')
    expect(shortList(['a', 'b', 'c'])).toBe('a, b e c')
    expect(shortList(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])).toBe('a, b, c, d, e e mais 3')
  })
})
