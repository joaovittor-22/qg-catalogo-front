import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type APIRequestContext, type Page } from '@playwright/test'
import { API, chamar, PLATAFORMA_EMAIL, PLATAFORMA_SENHA, SENHA, tokenDe } from '../e2e/support'

/** Lojas inventadas, com produtos e fotos do catálogo da plataforma. */
interface ProdutoDemo {
  nome: string
  preco: number
  foto: string
  unidadeVenda?: string
  passo?: number
}
interface LojaDemo {
  nome: string
  descricao: string
  categorias: { nome: string; produtos: ProdutoDemo[] }[]
}
export const DEMOS = JSON.parse(
  readFileSync(join(import.meta.dirname, 'lojas.json'), 'utf8'),
) as Record<string, LojaDemo>

export const CENTRO = { latitude: -16.704058, longitude: -49.270077 }

/** A identidade de cada loja: cor, produto do logo e a frase do banner. */
const MARCAS: Record<string, { cor: string; produto: string; frase: string; apoio: string }> = {
  mercadinho: {
    cor: '#c2410c',
    produto: 'Tomate Italiano',
    frase: 'Quinta da feira',
    apoio: 'Frutas e legumes fresquinhos toda semana',
  },
  padaria: {
    cor: '#7a3b1d',
    produto: 'Pão Francês',
    frase: 'Pão quente às 6h e às 16h',
    apoio: 'Fornada no forno a lenha, todo dia',
  },
  acougue: {
    cor: '#9b1c1c',
    produto: 'Carne Bovina Picanha',
    frase: 'Sexta do churrasco',
    apoio: 'Peça até as 17h e receba hoje',
  },
  hortifruti: {
    cor: '#2f7d32',
    produto: 'Alface Crespa',
    frase: 'Colhido hoje cedo',
    apoio: 'Verduras direto do produtor',
  },
  bebidas: {
    cor: '#0b5fa5',
    produto: 'Suco de Uva',
    frase: 'Gelada na sua porta',
    apoio: 'Entrega de segunda a domingo',
  },
  atacado: {
    cor: '#3d4a5c',
    produto: 'Arroz Branco',
    frase: 'Quanto mais, menos',
    apoio: 'Preço de atacado a partir de 6 unidades',
  },
  petshop: {
    cor: '#6d3bbd',
    produto: 'Coleira Guia',
    frase: 'Passeio com estilo',
    apoio: 'Coleiras e guias de todas as cores',
  },
  papelaria: {
    cor: '#b45309',
    produto: 'Lápis de Cor Faber',
    frase: 'Volta às aulas',
    apoio: 'A lista inteira num pedido só',
  },
}

async function arte(tipo: string, largura: number, altura: number, html: string): Promise<Buffer> {
  const { cor, produto } = MARCAS[tipo]!
  const { foto } = DEMOS[tipo]!.categorias.flatMap((categoria) => categoria.produtos).find((item) =>
    item.nome.startsWith(produto),
  )!
  const imagem = `data:image/webp;base64,${readFileSync(join(process.env.FOTOS_DIR ?? '', foto)).toString('base64')}`
  const navegador = await chromium.launch()
  // Sem isto, valeriam as opções de celular da configuração.
  const page = await navegador.newPage({
    viewport: { width: largura, height: altura },
    isMobile: false,
    deviceScaleFactor: 1,
  })
  await page.setContent(
    `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:${largura}px;height:${altura}px;overflow:hidden;background:${cor};color:#fff;font-family:Nunito,'Noto Sans',sans-serif}</style>${html.replaceAll('FOTO', imagem)}`,
  )
  await page.waitForTimeout(150)
  const png = await page.screenshot()
  await navegador.close()
  return png
}

export const logo = (tipo: string) =>
  arte(
    tipo,
    256,
    256,
    '<div style="width:212px;height:212px;margin:22px;border-radius:50%;background:#fff;display:grid;place-items:center"><img src="FOTO" style="width:160px;height:160px;object-fit:contain"></div>',
  )

const banner = (tipo: string) =>
  arte(
    tipo,
    1200,
    560,
    `<div style="position:absolute;right:-90px;top:-60px;width:680px;height:680px;border-radius:50%;background:#fff"></div>
     <img src="FOTO" style="position:absolute;right:50px;top:70px;width:420px;height:420px;object-fit:contain">
     <div style="position:absolute;left:60px;top:0;height:560px;width:540px;display:flex;flex-direction:column;justify-content:center">
       <p style="font-size:76px;font-weight:900;line-height:1.02;letter-spacing:-2px">${MARCAS[tipo]!.frase}</p>
       <p style="font-size:34px;font-weight:600;margin-top:24px;opacity:.92">${MARCAS[tipo]!.apoio}</p></div>`,
  )

/** No ar, quem entrega as fotos é o nginx; aqui, a pasta da API. */
export async function comFotos(page: Page) {
  await page.route('**/imagens/**', (rota) =>
    rota.fulfill({
      path: join(
        process.env.E2E_IMAGENS_DIR ?? '',
        new URL(rota.request().url()).pathname.replace('/imagens/', ''),
      ),
    }),
  )
}

/** O que cada loja muda em alguns produtos: promoção, atacado, texto do produto. */
export type Ajustes = Record<string, Record<string, unknown>>

export interface LojaNoAr {
  id: number
  slug: string
  token: string
  email: string
  ids: Record<string, number>
}

export async function criarLoja(
  api: APIRequestContext,
  tipo: string,
  ajustes: Ajustes = {},
  empresa: Record<string, unknown> = {},
): Promise<LojaNoAr> {
  const demo = DEMOS[tipo]!
  const slug = `demo-${tipo}-${Date.now().toString(36)}`
  const email = `${slug}@teste.local`
  const plataforma = await tokenDe(api, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  const { id } = await chamar<{ id: number }>(
    api,
    'POST',
    '/api/plataforma/tenants',
    { slug, nome: demo.nome, adminNome: 'Lia', adminEmail: email, adminSenha: SENHA },
    plataforma,
  )
  const token = await tokenDe(api, email)
  await chamar(
    api,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: demo.nome,
      descricao: demo.descricao,
      whatsapp: '62999990000',
      cep: '74175120',
      rua: 'Rua 1131',
      numero: '100',
      bairro: 'Setor Marista',
      cidade: 'Goiânia',
      uf: 'GO',
      ...CENTRO,
      lojaAberta: true,
      aceitaRetirada: true,
      tempoEstimadoMin: 30,
      tempoEstimadoMax: 50,
      horarios: Array.from({ length: 7 }, (_, i) => ({
        diaSemana: i + 1,
        aberto: true,
        abreAs: '00:00:00',
        fechaAs: '23:59:00',
      })),
      formasPagamento: ['pix', 'dinheiro', 'credito', 'debito'].map((forma) => ({
        tipo: forma,
        ativo: true,
      })),
      ...empresa,
    },
    token,
  )
  await api.post(`${API}/api/admin/empresa/logo`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: { arquivo: { name: 'logo.png', mimeType: 'image/png', buffer: await logo(tipo) } },
  })
  const { id: bannerId } = await chamar<{ id: number }>(
    api,
    'POST',
    '/api/admin/banners',
    { tipo: 'CARROSSEL', descricao: MARCAS[tipo]!.frase, ativo: true },
    token,
  )
  const enviado = await api.post(`${API}/api/admin/banners/${bannerId}/imagem`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      arquivo: { name: 'banner.png', mimeType: 'image/png', buffer: await banner(tipo) },
    },
  })
  if (!enviado.ok()) throw new Error(`banner: ${enviado.status()} ${await enviado.text()}`)
  const ids: Record<string, number> = {}
  for (const [ordem, categoria] of demo.categorias.entries()) {
    const criada = await chamar<{ id: number }>(
      api,
      'POST',
      '/api/admin/categorias',
      { nome: categoria.nome, ordem, ativo: true },
      token,
    )
    for (const { foto, ...produto } of categoria.produtos) {
      const novo = await chamar<{ id: number }>(
        api,
        'POST',
        '/api/admin/produtos',
        { ...produto, categoriaId: criada.id, ativo: true, ...ajustes[produto.nome] },
        token,
      )
      ids[produto.nome] = novo.id
      const envio = await api.post(`${API}/api/admin/produtos/${novo.id}/foto`, {
        headers: { Authorization: `Bearer ${token}` },
        multipart: {
          arquivo: {
            name: foto,
            mimeType: 'image/webp',
            buffer: readFileSync(join(process.env.FOTOS_DIR ?? '', foto)),
          },
        },
      })
      if (!envio.ok()) throw new Error(`foto ${foto}: ${envio.status()} ${await envio.text()}`)
    }
  }
  return { id, slug, token, email, ids }
}
