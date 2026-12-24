import { describe, expect, it } from 'vitest'
import {
  decodeHeader,
  PAGE_SIZE,
  productSearchParams,
  readProductFilter,
  readSkip,
} from '../../server/utils/catalog'

describe('lista de produtos do cardápio', () => {
  it('usa um filtro por vez, e a busca vale na loja inteira', () => {
    expect(readProductFilter({ busca: ' arroz ', categoriaId: '3', secao: 'natal' })).toEqual({
      search: 'arroz',
    })
    expect(readProductFilter({ busca: '  ', categoriaId: '3', secao: 'natal' })).toEqual({
      categoryId: 3,
    })
    expect(readProductFilter({ secao: 'natal' })).toEqual({ sectionId: 'natal' })
  })

  it('abre um tipo da categoria, e "todos" pede a categoria inteira', () => {
    const cervejas = readProductFilter({ categoriaId: '3', grupo: ' cervejas ' })
    expect(cervejas).toEqual({ categoryId: 3, groupId: 'cervejas' })
    expect(productSearchParams(cervejas).get('grupo')).toBe('cervejas')
    const inteira = readProductFilter({ secao: 'natal', grupo: 'todos' })
    expect(inteira).toEqual({ sectionId: 'natal', groupId: 'todos' })
    expect(productSearchParams(inteira).has('grupo')).toBe(false)
    // Sem categoria não há o que separar, e a busca vale na loja inteira.
    expect(readProductFilter({ grupo: 'cervejas' })).toEqual({})
    expect(readProductFilter({ busca: 'suco', categoriaId: '3', grupo: 'cervejas' })).toEqual({
      search: 'suco',
    })
  })

  it('trata filtro estranho como página inicial', () => {
    for (const query of [
      {},
      { categoriaId: 'abc' },
      { categoriaId: '-1' },
      { categoriaId: '1.5' },
      { categoriaId: ['1', '2'] },
      { secao: ' ' },
    ])
      expect(readProductFilter(query)).toEqual({})
  })

  it('pede uma parte por vez e continua de onde parou', () => {
    expect(productSearchParams({ categoryId: 3 }).toString()).toBe(
      `limite=${PAGE_SIZE}&categoriaId=3`,
    )
    expect(productSearchParams({ search: 'pão & leite' }, 24).toString()).toBe(
      `limite=${PAGE_SIZE}&pular=24&busca=p%C3%A3o+%26+leite`,
    )
    expect(productSearchParams({ sectionId: 'oferta-do-dia' }).get('secao')).toBe('oferta-do-dia')
  })

  it('ignora ponto de partida inválido e limita o exagerado', () => {
    expect([undefined, 'x', '-5', '1.5'].map((pular) => readSkip({ pular }))).toEqual([0, 0, 0, 0])
    expect(readSkip({ pular: '48' })).toBe(48)
    expect(readSkip({ pular: '99999999' })).toBe(100_000)
  })

  it('lê a busca corrigida do cabeçalho', () => {
    expect(decodeHeader('p%C3%A3o+de+forma')).toBe('pão de forma')
    expect(decodeHeader(null)).toBeUndefined()
  })
})
