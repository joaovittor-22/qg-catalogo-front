import { beforeEach, describe, expect, it } from 'vitest'
import { moveStoreData } from '~/utils/moved-store-data'
import { currentStoreSlug, movedStorePath } from '../../shared/moved-stores'

const from = 'mercado-boranerd'
const to = 'catalogo'

describe('endereço antigo da loja', () => {
  it.each([
    ['/mercado-boranerd', '/catalogo'],
    ['/mercado-boranerd/', '/catalogo/'],
    ['/mercado-boranerd?busca=arroz', '/catalogo?busca=arroz'],
    ['/mercado-boranerd/pedido/K7P2QX?t=abc-_1', '/catalogo/pedido/K7P2QX?t=abc-_1'],
    ['/Mercado-BoraNerd/lista', '/catalogo/lista'],
  ])('%s vai para %s', (url, expected) => {
    expect(movedStorePath(url)).toBe(expected)
  })

  it.each([
    '/',
    '/catalogo',
    '/outra-loja/pedido/K7P2QX',
    '/mercado-boranerd-2',
    '/api/storefront/mercado-boranerd/catalog',
    '/constructor',
    '/__proto__/x',
  ])('%s fica como está', (url) => {
    expect(movedStorePath(url)).toBeUndefined()
  })

  it('a chamada de uma aba aberta antes da troca usa o endereço atual', () => {
    expect(currentStoreSlug(from)).toBe(to)
    expect(currentStoreSlug('outra-loja')).toBe('outra-loja')
  })
})

describe('dados do aparelho', () => {
  beforeEach(() => localStorage.clear())

  it('passam para o endereço atual, e a favorita abre nele', () => {
    localStorage.setItem(`cart:${from}`, '[1]')
    localStorage.setItem('cart:outra-loja', '[2]')
    localStorage.setItem('lojas-favoritas', `[{"slug":"${from}","name":"Mercado BoraNerd"}]`)
    expect(moveStoreData(localStorage, from, to)).toBe(true)
    expect(localStorage.getItem(`cart:${to}`)).toBe('[1]')
    expect(localStorage.getItem(`cart:${from}`)).toBeNull()
    expect(localStorage.getItem('cart:outra-loja')).toBe('[2]')
    expect(localStorage.getItem('lojas-favoritas')).toBe(
      `[{"slug":"${to}","name":"Mercado BoraNerd"}]`,
    )
    expect(moveStoreData(localStorage, from, to)).toBe(false)
  })

  it('não trocam a sacola que já existe no endereço atual', () => {
    localStorage.setItem(`cart:${from}`, '[1]')
    localStorage.setItem(`cart:${to}`, '[9]')
    moveStoreData(localStorage, from, to)
    expect(localStorage.getItem(`cart:${to}`)).toBe('[9]')
  })
})
