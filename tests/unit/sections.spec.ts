import { describe, expect, it } from 'vitest'
import { bannerLink } from '../../app/features/banners/links'
import {
  moveSection,
  sectionsProblem,
  toEditable,
  toRequest,
} from '../../app/features/sections/sections'
import { placeImage } from '../../app/utils/image'

const sections = toEditable([
  { chave: 'feira', tipo: 'TEMA', titulo: 'Feira', ativo: true, icone: true },
  { chave: 'busca-1', tipo: 'BUSCA', titulo: 'Natal', busca: 'panetone', ativo: true },
])

describe('seções da página inicial', () => {
  it('troca com a vizinha e ignora as pontas', () => {
    expect(moveSection(sections, 1, -1).map((section) => section.chave)).toEqual([
      'busca-1',
      'feira',
    ])
    expect(moveSection(sections, 0, -1)).toBe(sections)
    expect(moveSection(sections, 1, 1)).toBe(sections)
  })

  it('manda só o que a API guarda; a seção nova vai sem chave', () => {
    const added = { ...sections[1]!, id: 'nova-1', chave: undefined, titulo: ' Páscoa ' }
    expect(toRequest([sections[0]!, added])).toEqual([
      { chave: 'feira', titulo: 'Feira', busca: undefined, ativo: true, icone: true },
      { chave: undefined, titulo: 'Páscoa', busca: 'panetone', ativo: true, icone: false },
    ])
    expect(sectionsProblem([{ ...added, titulo: ' ' }])).not.toBe('')
    expect(sectionsProblem(sections)).toBe('')
  })
})

describe('banners', () => {
  it('leva à seção, à busca ou ao produto da própria loja', () => {
    expect(bannerLink('loja', { destinoTipo: 'SECAO', destinoValor: 'natal' })).toEqual({
      path: '/loja',
      query: { secao: 'natal' },
    })
    expect(
      bannerLink('loja', { destinoTipo: 'SECAO', destinoValor: 'bebidas', categoriaId: 7 }),
    ).toEqual({ path: '/loja', query: { categoria: '7' } })
    expect(bannerLink('loja', { destinoTipo: 'BUSCA', destinoValor: 'suco' })).toEqual({
      path: '/loja',
      query: { busca: 'suco' },
    })
    expect(bannerLink('loja', { destinoTipo: 'PRODUTO', destinoValor: '../x' })).toBe(
      '/loja/produto/..%2Fx',
    )
    expect(bannerLink('loja', { destinoTipo: 'NENHUM' })).toBeUndefined()
  })

  it('corta pelo centro no banner e mostra inteiro no ícone', () => {
    const photo = { width: 1000, height: 500 }
    expect(placeImage(photo, { width: 200, height: 200, fit: 'cover' })).toEqual({
      x: -100,
      y: 0,
      width: 400,
      height: 200,
    })
    expect(placeImage(photo, { width: 200, height: 200, fit: 'contain' })).toEqual({
      x: 0,
      y: 50,
      width: 200,
      height: 100,
    })
  })
})
