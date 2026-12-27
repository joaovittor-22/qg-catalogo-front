import { describe, expect, it } from 'vitest'
import { storeData, storeSeo } from '../../app/features/storefront/seo'
import { SEGMENTS } from '../../app/features/segments/segments'
import { isIndexable, robotsTxt, siteOrigin, sitemapXml } from '../../server/utils/indexing'

describe('o que o buscador pode guardar', () => {
  it('a página inicial, o cadastro, a página de cada loja e a lista inteligente dela', () => {
    for (const url of [
      '/',
      '/?utm_source=x',
      '/cadastro',
      '/mercado',
      '/mercado/',
      '/mercado/lista',
      '/mercado?categoria=3',
      '/para/padaria',
      '/para/pet-shop?utm_source=x',
    ])
      expect(isIndexable(url), url).toBe(true)
  })
  it('nada de produto, busca, pedido, painel ou API', () => {
    for (const url of [
      '/mercado/produto/901',
      '/mercado?busca=arroz',
      '/mercado/carrinho',
      '/mercado/listas',
      '/admin/lista',
      '/mercado/pedido/K7M2P9',
      '/p/K7M2P9',
      '/login',
      '/admin',
      '/plataforma/analises',
      '/termos',
      '/api/storefront/mercado/catalog',
      '/llms.txt',
      '//golpe.com',
      '/para',
      '/para/lista',
      '/para/tipo-que-nao-existe',
    ])
      expect(isIndexable(url), url).toBe(false)
  })
})

describe('arquivos dos buscadores', () => {
  it('o mapa do site tem a inicial, os tipos de loja e as lojas, e nenhum produto', () => {
    const xml = sitemapXml('https://mesa.test', ['mercado', 'padaria-do-ze'])
    expect(xml.match(/<loc>[^<]+/g)).toEqual([
      '<loc>https://mesa.test/',
      '<loc>https://mesa.test/cadastro',
      ...SEGMENTS.map((segment) => `<loc>https://mesa.test/para/${segment.slug}`),
      '<loc>https://mesa.test/mercado',
      '<loc>https://mesa.test/mercado/lista',
      '<loc>https://mesa.test/padaria-do-ze',
      '<loc>https://mesa.test/padaria-do-ze/lista',
    ])
  })
  it('só Google e Bing abrem a página de um produto, para ler o noindex', () => {
    const [searchers = '', others = ''] = robotsTxt('https://mesa.test').split('User-agent: *')
    expect(searchers).not.toContain('/produto/')
    expect(others).toContain('Disallow: /*/produto/')
    expect(others).toContain('Sitemap: https://mesa.test/sitemap.xml')
  })
  it('usa o endereço configurado, e não o que veio no pedido', () => {
    expect(siteOrigin('https://mesa.test/', 'https://outro.test')).toBe('https://mesa.test')
    expect(siteOrigin('', 'http://localhost:3000')).toBe('http://localhost:3000')
  })
})

describe('como a loja aparece no buscador', () => {
  const url = 'https://mesa.test/loja'
  it('a pública é lista de compras, e não um comércio', () => {
    const store = { nomeFantasia: 'Mercado Teste' }
    const seo = storeSeo(store, 'PUBLICA')
    expect(seo.title).toBe('Mercado Teste — Lista de compras com preços de mercado')
    expect(seo.description).toContain('preços médios')
    expect(seo.description.length).toBeLessThanOrEqual(160)
    expect(storeData(store, 'PUBLICA', url, seo.description)).toMatchObject({ '@type': 'WebSite' })
  })
  it('a que vende usa a descrição dela, cortada em palavra inteira', () => {
    const store = { nomeFantasia: 'Padaria', descricao: `Pães   frescos ${'todo dia '.repeat(30)}` }
    const seo = storeSeo(store, 'PRIVADA')
    expect(seo.title).toBe('Padaria — Cardápio online e pedidos pelo WhatsApp')
    expect(seo.description).toMatch(/^Pães frescos todo .*(todo|dia)…$/)
    expect(seo.description.length).toBeLessThanOrEqual(160)
    expect(storeData(store, 'PRIVADA', url, '')).toMatchObject({ '@type': 'Store', url })
  })
  it('com uma categoria aberta, ela vem no título', () => {
    expect(storeSeo({ nomeFantasia: 'Padaria' }, 'PRIVADA', 'Bebidas').title).toBe(
      'Bebidas — Padaria',
    )
  })
})
