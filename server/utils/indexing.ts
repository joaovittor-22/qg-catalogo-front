import { SEGMENTS } from '../../app/features/segments/segments'

/** Telas de um segmento só, que não são lojas nem servem para quem chega pela busca. */
const PRIVATE_PAGES = new Set([
  'admin',
  'animacao-loading',
  'esqueci-senha',
  'favoritas',
  'login',
  'para',
  'plataforma',
  'privacidade',
  'privacidade-clientes',
  'redefinir-senha',
  'termos',
])

/** As páginas de cada tipo de loja. */
const SEGMENT_PATHS = SEGMENTS.map(({ slug }) => `/para/${slug}`)

/**
 * Se o buscador pode guardar a página: só a inicial, as de cada tipo de loja, o cadastro, a página de cada loja e a lista
 * inteligente dela, que não mostra produto. Produto, busca, carrinho, pedido e painel ficam de fora — inclusive tela nova, até alguém pôr aqui.
 */
export function isIndexable(url: string): boolean {
  const { pathname, searchParams } = new URL(`http://site${url}`)
  if (pathname === '/') return true
  if (pathname.startsWith('/para/')) return SEGMENT_PATHS.includes(pathname)
  const [page = '', ...rest] = pathname.slice(1).replace(/\/$/, '').split('/')
  return (
    (!rest.length || (rest.length === 1 && rest[0] === 'lista')) &&
    /^[\w-]{1,100}$/.test(page) &&
    !PRIVATE_PAGES.has(page) &&
    !searchParams.has('busca')
  )
}

/** Endereço do site nos arquivos dos buscadores: o configurado, ou o deste pedido. */
export function siteOrigin(configured: string, requestOrigin: string): string {
  return (configured || requestOrigin).replace(/\/+$/, '')
}

export function robotsTxt(origin: string): string {
  return [
    '# Google e Bing podem abrir a página de um produto para ler nela o "noindex". Os outros robôs,',
    '# nem isso: a lista de produtos não é para copiar.',
    'User-agent: Googlebot',
    'User-agent: Bingbot',
    'Disallow: /api/',
    '',
    'User-agent: *',
    'Disallow: /api/',
    'Disallow: /*/produto/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n')
}

/** Loja no mapa do site. A lista inteligente só entra na pública: a que vende concentra a busca no cardápio. */
export interface SitemapStore {
  slug?: string
  tipo?: 'PUBLICA' | 'PRIVADA'
}

export function sitemapXml(origin: string, stores: SitemapStore[]): string {
  const paths = [
    '/',
    '/cadastro',
    ...SEGMENT_PATHS,
    ...stores.flatMap(({ slug, tipo }) => {
      if (!slug) return []
      const store = `/${encodeURIComponent(slug)}`
      return tipo === 'PRIVADA' ? [store] : [store, `${store}/lista`]
    }),
  ]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
}
