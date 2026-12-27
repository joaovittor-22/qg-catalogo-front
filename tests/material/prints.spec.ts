import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, type Page } from '@playwright/test'
import {
  abrir,
  chamar,
  PLATAFORMA_EMAIL,
  PLATAFORMA_SENHA,
  semAbrirJanelas,
  tokenDe,
} from '../e2e/support'
import { comFotos, criarLoja, DEMOS, logo, type LojaNoAr } from './lojas'
import { entrarNoPainel, pedir, sairParaEntrega } from './passos'

/** Um print por caso de uso de cada tipo de loja, para as páginas /para/... */
const SAIDA = process.env.PRINTS_DIR ?? 'test-results/prints'
mkdirSync(SAIDA, { recursive: true })

const foto = async (page: Page, nome: string) => {
  // Espera as fotos dos produtos, e não só a página.
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(900)
  await page.screenshot({ path: join(SAIDA, `${nome}.png`) })
}
const rolar = (page: Page, y: number) => page.evaluate((v) => window.scrollTo(0, v), y)

async function por(page: Page, loja: LojaNoAr, nome: string, vezes = 1, nota?: string) {
  await abrir(page, `/${loja.slug}/produto/${loja.ids[nome]}`)
  for (let i = 1; i < vezes; i++)
    await page.getByRole('button', { name: 'Aumentar quantidade' }).first().click()
  if (nota) await page.getByLabel('Alguma observação?').fill(nota)
  await page.getByRole('button', { name: /^Adicionar ·/ }).click()
  await page.waitForTimeout(400)
}

test.beforeEach(async ({ page }) => {
  await semAbrirJanelas(page)
  await comFotos(page)
})

test('mercadinho', async ({ page, request }) => {
  const loja = await criarLoja(request, 'mercadinho')
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'mercadinho')
  await page.getByPlaceholder('O que você procura hoje?').fill('macarao')
  await page.waitForTimeout(1200)
  await foto(page, 'mercadinho-busca')
  await abrir(page, `/${loja.slug}/lista`)
  await foto(page, 'mercadinho-lista')
  const feito = await pedir(request, loja, 'Marina', [
    { produtoId: loja.ids['Arroz Branco Tipo 1 Camil 5kg'], qtd: 1, preferenciaFalta: 'similar' },
    { produtoId: loja.ids['Banana Prata'], qtd: 2, preferenciaFalta: 'reembolsar' },
    { produtoId: loja.ids['Leite Integral UHT Italac 1L'], qtd: 6, preferenciaFalta: 'similar' },
  ])
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: feito.numero },
    loja.token,
  )
  await entrarNoPainel(page, loja)
  await abrir(page, `/admin/pedidos/${feito.id}`)
  await foto(page, 'mercadinho-conferencia')
})

test('padaria', async ({ page, request }) => {
  const loja = await criarLoja(request, 'padaria')
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'padaria')
  await abrir(page, `/${loja.slug}/produto/${loja.ids['Pão Francês']}`)
  await page.getByRole('button', { name: 'Aumentar quantidade' }).first().click()
  await foto(page, 'padaria-peso')
  await abrir(page, `/${loja.slug}/produto/${loja.ids['Bolo Caseiro de Cenoura']}`)
  await page.getByLabel('Alguma observação?').fill('Escrever “Parabéns, Ana!” em cima')
  await foto(page, 'padaria-observacao')
  await por(page, loja, 'Pão Francês', 2)
  await abrir(page, `/${loja.slug}/checkout`)
  await page.getByLabel('Nome').fill('Marina')
  await page.getByLabel('Telefone').fill('62981112222')
  await page.getByText('Retirada', { exact: true }).click()
  await rolar(page, 0)
  await foto(page, 'padaria-retirada')
})

test('açougue', async ({ page, request }) => {
  const loja = await criarLoja(request, 'acougue', {
    'Carne Bovina Picanha': { aceitaObservacao: true },
  })
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'acougue')
  await abrir(page, `/${loja.slug}/produto/${loja.ids['Carne Bovina Picanha']}`)
  await page.getByRole('button', { name: 'Aumentar quantidade' }).first().click()
  await page.getByRole('button', { name: 'Aumentar quantidade' }).first().click()
  await page.getByLabel('Alguma observação?').fill('Cortar em bifes de dois dedos')
  await foto(page, 'acougue-corte')
  await por(page, loja, 'Carne Bovina Picanha', 3, 'Cortar em bifes de dois dedos')
  await por(page, loja, 'Linguiça Toscana a Granel', 2)
  await por(page, loja, 'Sal Grosso para Churrasco Cisne 1kg')
  await abrir(page, `/${loja.slug}/carrinho`)
  await foto(page, 'acougue-sacola')
  const feito = await pedir(request, loja, 'Marina', [
    { produtoId: loja.ids['Carne Bovina Picanha'], qtd: 3, preferenciaFalta: 'reembolsar' },
  ])
  await abrir(page, `/${loja.slug}/pedido/${feito.numero}?t=${feito.acompanhamentoToken}`)
  await foto(page, 'acougue-pedido')
})

test('hortifrúti', async ({ page, request }) => {
  const loja = await criarLoja(request, 'hortifruti')
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'hortifruti')
  await abrir(page, `/${loja.slug}/produto/${loja.ids['Banana Prata']}`)
  await page.getByLabel('Alguma observação?').fill('Mais verdes, por favor')
  await foto(page, 'hortifruti-ponto')
  await por(page, loja, 'Morango', 2)
  await por(page, loja, 'Alface Crespa Unidade')
  await abrir(page, `/${loja.slug}/checkout`)
  await page.getByLabel('Nome').fill('Marina')
  await page.getByLabel('Telefone').fill('62981112222')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Dinheiro', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Substituir por', { exact: true }).first().click()
  await page.waitForTimeout(800)
  await foto(page, 'hortifruti-falta')
  await entrarNoPainel(page, loja)
  await abrir(page, `/admin/produtos/${loja.ids['Tomate Italiano']}`)
  await page.getByLabel('Preço *').scrollIntoViewIfNeeded()
  await page
    .getByLabel('Preço *')
    .evaluate((campo) => window.scrollBy(0, campo.getBoundingClientRect().top - 180))
  await foto(page, 'hortifruti-preco')
})

test('bebidas', async ({ page, request }) => {
  const loja = await criarLoja(
    request,
    'bebidas',
    {
      'Guaraná Antarctica 2L': { precoPromocional: 6.99, destaque: true },
      'Coca-Cola Zero 2L': { precoPromocional: 9.49, destaque: true },
    },
    { freteGratisAPartir: 80, pedidoMinimo: 20 },
  )
  for (const faixa of [
    { ateKm: 2, frete: 5, tempoMin: 20, tempoMax: 35 },
    { ateKm: 5, frete: 9, tempoMin: 30, tempoMax: 50 },
    { ateKm: 8, frete: 14, tempoMin: 45, tempoMax: 70 },
  ])
    await chamar(request, 'POST', '/api/admin/empresa/faixas-entrega', faixa, loja.token)
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'bebidas')
  await page.getByText('Refrigerantes', { exact: true }).first().click()
  await page.waitForTimeout(900)
  await foto(page, 'bebidas-promocao')
  const feito = await pedir(request, loja, 'Marina', [
    { produtoId: loja.ids['Guaraná Antarctica 2L'], qtd: 3, preferenciaFalta: 'similar' },
  ])
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: feito.numero },
    loja.token,
  )
  const mover = await sairParaEntrega(request, loja, feito.id)
  await mover(3)
  await abrir(page, `/${loja.slug}/pedido/${feito.numero}?t=${feito.acompanhamentoToken}`)
  await page.getByText('Ver Carlos no mapa').click()
  await page.waitForTimeout(6000)
  await foto(page, 'bebidas-mapa')
  await entrarNoPainel(page, loja)
  await abrir(page, '/admin/entrega')
  await foto(page, 'bebidas-frete')
})

const ATACADO = {
  'Arroz Branco Tipo 1 Camil 5kg': { precoAtacado: 26.9, atacadoMinimo: 6 },
  'Feijão Carioca Camil 1kg': { precoAtacado: 7.79, atacadoMinimo: 10 },
  'Óleo de Soja Soya 900ml': { precoAtacado: 7.29, atacadoMinimo: 12 },
  'Açúcar Refinado União 1kg': { precoAtacado: 4.99, atacadoMinimo: 10 },
  'Copo Descartável 200ml 100 Unidades': { precoAtacado: 6.9, atacadoMinimo: 5 },
}

test('atacado', async ({ page, request }) => {
  const loja = await criarLoja(request, 'atacado', ATACADO, { pedidoMinimo: 150 })
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'atacado')
  await page.getByText('Mercearia', { exact: true }).first().click()
  await page.waitForTimeout(900)
  await foto(page, 'atacado-precos')
  await por(page, loja, 'Arroz Branco Tipo 1 Camil 5kg', 5)
  await por(page, loja, 'Óleo de Soja Soya 900ml', 12)
  await abrir(page, `/${loja.slug}/carrinho`)
  await foto(page, 'atacado-sacola')
  const fornecedor = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/fornecedores',
    { nome: 'Cerealista São João', telefone: '62988887777', email: 'vendas@fornecedor.test' },
    loja.token,
  )
  await entrarNoPainel(page, loja)
  await abrir(page, `/admin/compras/novo?fornecedor=${fornecedor.id}`)
  for (const [nome, qtd, preco] of [
    ['Arroz Branco Tipo 1 Camil 5kg', '40', 21.5],
    ['Feijão Carioca Camil 1kg', '60', 5.9],
  ] as const) {
    await chamar(
      request,
      'PUT',
      `/api/admin/compras/produtos/${loja.ids[nome]}`,
      { precoCompra: preco, fornecedorId: fornecedor.id },
      loja.token,
    ).catch((erro) => console.log(String(erro)))
    await page.getByLabel('Buscar produto para o pedido').fill(nome.slice(0, 12))
    await page
      .getByRole('button', { name: new RegExp(nome) })
      .first()
      .click()
    await page.getByLabel(`Quantidade de ${nome}`).fill(qtd)
  }
  await page
    .getByTestId('total-da-compra')
    .evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().bottom - 560))
  await foto(page, 'atacado-compras')
})

test('pet shop', async ({ page, request }) => {
  const racao = 'Ração Golden Special Cães Adultos Frango e Carne 15kg'
  const loja = await criarLoja(request, 'petshop', {
    [racao]: {
      informacoes:
        'Para cães adultos de porte médio e grande.\nPacote de 15 kg.\nGuarde em lugar seco.',
    },
  })
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'petshop')
  await abrir(page, `/${loja.slug}/produto/${loja.ids[racao]}`)
  await rolar(page, 420)
  await foto(page, 'petshop-produto')
  await por(page, loja, racao)
  await por(page, loja, 'Petisco Bifinho Doguitos para Cães Adultos Carne 65g', 3)
  await abrir(page, `/${loja.slug}/carrinho`)
  await page.getByRole('button', { name: 'Salvar lista' }).click()
  await page.getByLabel('Nome da lista').fill('Compra do mês do Thor')
  await page.getByLabel('Nome da lista').press('Enter')
  await page.waitForTimeout(600)
  await abrir(page, `/${loja.slug}/listas`)
  await page.getByRole('button', { name: 'Ver produtos' }).click()
  await page.waitForTimeout(900)
  await foto(page, 'petshop-lista')
  const feito = await pedir(request, loja, 'Marina', [
    { produtoId: loja.ids[racao], qtd: 1, preferenciaFalta: 'reembolsar' },
  ])
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: feito.numero },
    loja.token,
  )
  for (const status of ['em_separacao', 'saiu_para_entrega', 'concluido'])
    await chamar(request, 'PATCH', `/api/admin/pedidos/${feito.id}/status`, { status }, loja.token)
  await abrir(page, `/${loja.slug}/pedido/${feito.numero}?t=${feito.acompanhamentoToken}`)
  await page.getByRole('link', { name: 'Avaliar a compra' }).click()
  await page.getByRole('radio').first().focus()
  await page.keyboard.press('Space')
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
  await foto(page, 'petshop-avaliar')
})

test('papelaria', async ({ page, request }) => {
  const loja = await criarLoja(request, 'papelaria')
  await chamar(
    request,
    'POST',
    '/api/admin/cupons',
    { tipo: 'VALOR', valor: 20, minimo: 150, ativo: true },
    loja.token,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/cupons',
    { tipo: 'PERCENTUAL', valor: 10, minimo: 80, teto: 15, ativo: true },
    loja.token,
  )
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'papelaria')
  await por(page, loja, 'Caderno Universitário Jandaía Brasilidade Capa Dura 1x1 96 Folhas', 3)
  await por(page, loja, 'Lápis de Cor Faber-Castell com 12 Cores')
  await por(page, loja, 'Caneta Bic Cristal Azul 4 Unidades')
  await abrir(page, `/${loja.slug}/carrinho`)
  await foto(page, 'papelaria-cupom')
  await page.getByRole('button', { name: 'Salvar lista' }).click()
  await page.getByLabel('Nome da lista').fill('Material do 3º ano')
  await page.getByLabel('Nome da lista').press('Enter')
  await page.waitForTimeout(600)
  await abrir(page, `/${loja.slug}/listas`)
  await page.getByRole('button', { name: 'Ver produtos' }).click()
  await page.waitForTimeout(900)
  await foto(page, 'papelaria-lista')
  const plataforma = await tokenDe(request, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  const categoria = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/plataforma/catalogo/categorias',
    { nome: `Papelaria e Escritório`, ordem: 0, ativo: true },
    plataforma,
  ).catch(() => undefined)
  if (categoria)
    for (const { nome, preco } of DEMOS.papelaria!.categorias.flatMap((c) => c.produtos))
      await chamar(
        request,
        'POST',
        '/api/plataforma/catalogo/produtos',
        { nome, categoriaId: categoria.id, precoSugerido: preco, ativo: true },
        plataforma,
      )
  await entrarNoPainel(page, loja)
  await abrir(page, '/admin/importar/produtos')
  await page.getByPlaceholder(/./).first().fill('caderno')
  await page.waitForTimeout(900)
  for (const caixa of await page.locator('input[type="checkbox"]:not([disabled])').all())
    await caixa.check()
  await foto(page, 'papelaria-importar')
})

test('a loja no computador, para mostrar o domínio próprio', async ({ browser, request }) => {
  const loja = await criarLoja(request, 'padaria')
  const page = await browser.newPage({
    viewport: { width: 1180, height: 700 },
    deviceScaleFactor: 1.5,
    isMobile: false,
    hasTouch: false,
    baseURL: process.env.E2E_BASE_URL,
  })
  await semAbrirJanelas(page)
  await comFotos(page)
  await abrir(page, `/${loja.slug}`)
  await foto(page, 'padaria-computador')
  await page.close()
  writeFileSync(join(SAIDA, 'padaria-logo.png'), await logo('padaria'))
})
