import { beforeEach, describe, expect, it } from 'vitest'
import type { CheckoutValues } from '~/features/checkout/schemas/checkout'
import {
  forgetAddresses,
  readSavedAddresses,
  saveAddress,
} from '~/features/checkout/utils/saved-addresses'
import { safeRedirect } from '~/utils/redirect'
import { contentSecurityPolicy, withNonce } from '../../server/utils/csp'
import { isCrossSiteWrite, isSafeProxyPath } from '../../server/utils/request-guard'

describe('destino depois do login', () => {
  it('aceita só caminho deste site', () => {
    expect(safeRedirect('/admin/pedidos?status=novo')).toBe('/admin/pedidos?status=novo')
    for (const value of [
      '//golpe.com',
      '/\\golpe.com',
      '/\t/golpe.com',
      'https://golpe.com',
      'javascript:alert(1)',
      ['/admin'],
      undefined,
    ])
      expect(safeRedirect(value)).toBe('/admin')
  })
})

describe('caminho repassado à API', () => {
  it('aceita os caminhos do painel', () => {
    for (const path of ['pedidos', 'pedidos/12/status', 'produtos/3/imagem', 'tenants/loja-1'])
      expect(isSafeProxyPath(path)).toBe(true)
  })
  it('recusa o que sairia do prefixo', () => {
    for (const path of [
      '../plataforma/tenants',
      'a/../b',
      '%2e%2e/x',
      '..%2fx',
      'a\\..\\b',
      'a//b',
    ])
      expect(isSafeProxyPath(path)).toBe(false)
  })
})

describe('escrita vinda de outro site', () => {
  const own = 'https://loja.exemplo'
  it('recusa outro site e aceita o próprio', () => {
    expect(isCrossSiteWrite('POST', own, { origin: 'https://golpe.com' })).toBe(true)
    expect(isCrossSiteWrite('POST', own, { origin: 'null' })).toBe(true)
    expect(isCrossSiteWrite('DELETE', own, { fetchSite: 'cross-site' })).toBe(true)
    expect(isCrossSiteWrite('POST', own, { fetchSite: 'same-site' })).toBe(true)
    expect(isCrossSiteWrite('POST', own, { origin: own, fetchSite: 'same-origin' })).toBe(false)
    expect(isCrossSiteWrite('POST', own, {})).toBe(false)
    expect(isCrossSiteWrite('GET', own, { origin: 'https://golpe.com' })).toBe(false)
  })
})

describe('política de conteúdo', () => {
  it('não libera script solto e inclui o servidor do mapa', () => {
    const policy = contentSecurityPolicy('abc', [
      'https://mapa.exemplo/planet',
      'https://mapa.exemplo/fonts/{fontstack}/{range}.pbf',
      'nada',
    ])
    expect(policy).toContain("script-src 'self' 'nonce-abc'")
    expect(policy).toMatch(/connect-src 'self' https:\/\/mapa\.exemplo;/)
    expect(policy).not.toMatch(/script-src[^;]*unsafe/)
  })
  it('marca scripts e estilos', () => {
    expect(withNonce('<script>1</script><style>a</style>', 'n')).toBe(
      '<script nonce="n">1</script><style nonce="n">a</style>',
    )
  })
})

describe('endereços guardados no aparelho', () => {
  const values = {
    type: 'entrega',
    name: 'Ana',
    phone: '(62) 98888-7777',
    payment: 'pix',
    cep: '74000-000',
    street: 'Rua 1',
    number: '10',
    district: 'Centro',
    city: 'Goiânia',
    state: 'GO',
  } as CheckoutValues

  beforeEach(() => localStorage.clear())

  it('só aparecem com o mesmo telefone e na mesma loja', () => {
    saveAddress('loja', values)
    expect(readSavedAddresses('loja', '62988887777')).toHaveLength(1)
    expect(readSavedAddresses('loja', '62988887770')).toEqual([])
    expect(readSavedAddresses('outra', '62988887777')).toEqual([])
  })

  it('não repete, guarda no máximo três e pode apagar', () => {
    saveAddress('loja', values)
    saveAddress('loja', values)
    expect(readSavedAddresses('loja', values.phone)).toHaveLength(1)
    for (const number of ['11', '12', '13']) saveAddress('loja', { ...values, number })
    expect(readSavedAddresses('loja', values.phone).map((item) => item.number)).toEqual([
      '13',
      '12',
      '11',
    ])
    forgetAddresses('loja')
    expect(readSavedAddresses('loja', values.phone)).toEqual([])
  })

  it('retirada não guarda nada, e dado estragado é ignorado', () => {
    saveAddress('loja', { ...values, type: 'retirada' })
    expect(readSavedAddresses('loja', values.phone)).toEqual([])
    localStorage.setItem('enderecos:loja', '[{"phone":1},null,"x"]')
    expect(readSavedAddresses('loja', values.phone)).toEqual([])
  })
})
