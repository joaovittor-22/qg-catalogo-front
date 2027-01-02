import { describe, expect, it } from 'vitest'
import { isListed, storeData, storeSeo } from '../../app/features/storefront/seo'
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
    const xml = sitemapXml('https://site.test', [
      { slug: 'mercado', tipo: 'PUBLICA' },
      { slug: 'padaria-do-ze', tipo: 'PRIVADA' },
    ])
    expect(xml.match(/<loc>[^<]+/g)).toEqual([
      '<loc>https://site.test/',
      '<loc>https://site.test/cadastro',
      ...SEGMENTS.map((segment) => `<loc>https://site.test/para/${segment.slug}`),
      '<loc>https://site.test/mercado',
      '<loc>https://site.test/mercado/lista',
      '<loc>https://site.test/padaria-do-ze',
    ])
  })
  it('só Google e Bing abrem a página de um produto, para ler o noindex', () => {
    const [searchers = '', others = ''] = robotsTxt('https://site.test').split('User-agent: *')
    expect(searchers).not.toContain('/produto/')
    expect(others).toContain('Disallow: /*/produto/')
    expect(others).toContain('Sitemap: https://site.test/sitemap.xml')
  })
  it('usa o endereço configurado, e não o que veio no pedido', () => {
    expect(siteOrigin('https://site.test/', 'https://outro.test')).toBe('https://site.test')
    expect(siteOrigin('', 'http://localhost:3000')).toBe('http://localhost:3000')
  })
})

describe('como a loja aparece no buscador', () => {
  const url = 'https://site.test/loja'
  const padaria = {
    nomeFantasia: 'Pão Quente',
    telefone: '(62) 3333-4444',
    instagram: '@paoquente',
    logoUrl: 'https://site.test/logo.png',
    rua: 'Rua 1',
    numero: '10',
    bairro: 'Vila Nova',
    cidade: 'Goiânia',
    uf: 'GO',
    cep: '74000-000',
    horarios: [
      { diaSemana: 1, aberto: true, abreAs: '06:00:00', fechaAs: '20:00:00' },
      { diaSemana: 2, aberto: true },
      { diaSemana: 7, aberto: false, abreAs: '06:00:00', fechaAs: '12:00:00' },
    ],
  }
  const autorizada = {
    empresa: padaria,
    tipo: 'PRIVADA',
    ramo: 'PADARIA',
    naBusca: true,
  } as const

  it('a pública é lista de compras, e não um comércio', () => {
    const store = { empresa: { nomeFantasia: 'Mercado Teste' }, tipo: 'PUBLICA' } as const
    const seo = storeSeo(store)
    expect(seo.title).toBe('Mercado Teste — Lista de compras com preços de mercado')
    expect(seo.description).toContain('preços médios')
    expect(seo.description.length).toBeLessThanOrEqual(160)
    expect(storeData(store, url, seo.description)).toMatchObject({ '@type': 'WebSite' })
    expect(isListed(store)).toBe(true)
  })
  it('a autorizada abre com o nome e diz o que é e onde fica', () => {
    const seo = storeSeo(autorizada)
    expect(seo.title).toBe('Pão Quente — Padaria em Goiânia/GO (Vila Nova)')
    expect(seo.description).toMatch(/^Pão Quente — Padaria em Goiânia\/GO \(Vila Nova\)\. Veja/)
    expect(seo.description.length).toBeLessThanOrEqual(160)
  })
  it('não repete o tipo que já está no nome, com ou sem acento', () => {
    const titulo = (nomeFantasia: string, ramo: 'PADARIA' | 'MERCADINHO' | 'ACOUGUE') =>
      storeSeo({ ...autorizada, ramo, empresa: { ...padaria, nomeFantasia } }).title
    expect(titulo('Padaria do Zé', 'PADARIA')).toBe('Padaria do Zé — Goiânia/GO (Vila Nova)')
    expect(titulo('ACOUGUE BOI', 'ACOUGUE')).toBe('ACOUGUE BOI — Goiânia/GO (Vila Nova)')
    expect(titulo('Supermercado Zé', 'MERCADINHO')).toBe('Supermercado Zé — Goiânia/GO (Vila Nova)')
  })
  it('sem endereço ou sem tipo, diz só o que sabe', () => {
    const empresa = { nomeFantasia: 'Pão Quente' }
    expect(storeSeo({ ...autorizada, empresa }).title).toBe('Pão Quente — Padaria')
    expect(storeSeo({ ...autorizada, ramo: undefined }).title).toBe(
      'Pão Quente — Loja em Goiânia/GO (Vila Nova)',
    )
  })
  it('usa a descrição da loja, com o nome e a cidade na frente, cortada em palavra inteira', () => {
    const empresa = { ...padaria, descricao: `Pães   frescos ${'todo dia '.repeat(30)}` }
    const { description } = storeSeo({ ...autorizada, empresa })
    expect(description).toMatch(
      /^Pão Quente — Padaria em Goiânia\/GO \(Vila Nova\)\. Pães frescos todo .*(todo|dia)…$/,
    )
    expect(description.length).toBeLessThanOrEqual(160)
    const completa = { ...padaria, descricao: 'A Pão Quente assa de hora em hora em Goiania.' }
    expect(storeSeo({ ...autorizada, empresa: completa }).description).toBe(completa.descricao)
    // Disse o nome e não a cidade: ela entra, porque muita gente busca "padaria goiânia".
    const semCidade = { ...padaria, descricao: 'A Pão Quente assa de hora em hora.' }
    expect(storeSeo({ ...autorizada, empresa: semCidade }).description).toBe(
      'Pão Quente — Padaria em Goiânia/GO (Vila Nova). A Pão Quente assa de hora em hora.',
    )
  })
  it('conta ao Google o tipo de comércio, o endereço e os horários', () => {
    expect(storeData(autorizada, url, 'x')).toEqual({
      '@type': 'Bakery',
      name: 'Pão Quente',
      url,
      description: 'x',
      logo: padaria.logoUrl,
      image: padaria.logoUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Rua 1, 10, Vila Nova',
        addressLocality: 'Goiânia',
        addressRegion: 'GO',
        postalCode: '74000-000',
        addressCountry: 'BR',
      },
      telephone: '+556233334444',
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'Monday',
          opens: '06:00',
          closes: '20:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'Tuesday',
          opens: '00:00',
          closes: '23:59',
        },
      ],
      sameAs: ['https://www.instagram.com/paoquente/'],
    })
  })
  it('sem autorização, fica fora do buscador e não conta onde fica', () => {
    const store = { ...autorizada, naBusca: false }
    expect(isListed(store)).toBe(false)
    expect(isListed({ tipo: 'PRIVADA' })).toBe(false)
    expect(storeSeo(store).title).toBe('Pão Quente — Cardápio online e pedidos pelo WhatsApp')
    const data = JSON.stringify([storeSeo(store), storeData(store, url, '')])
    for (const segredo of ['Goiânia', 'Rua 1', '3333', 'Monday', 'instagram'])
      expect(data).not.toContain(segredo)
  })
  it('com uma categoria aberta, ela vem no título', () => {
    expect(storeSeo(autorizada, 'Bebidas').title).toBe('Bebidas — Pão Quente')
  })
})
