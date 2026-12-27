import { readFile } from 'node:fs/promises'
import { expect, test, type APIRequestContext } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  lojaPronta,
  produto,
  semBack,
  tornarPublica,
  SENHA,
  type LojaPronta,
} from './support'

/**
 * Compras da loja privada: fornecedor, produtos vinculados com preço de compra, pedido montado e
 * enviado, arquivos anexados e o lucro estimado no painel. Atendente e loja pública não veem.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n')
/** PNG de 1 × 1. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

async function vender(api: APIRequestContext, loja: LojaPronta, produtoId: number, qtd: number) {
  const { token } = await chamar<{ token: string }>(api, 'POST', `/api/public/${loja.slug}/sessao`)
  const feito = await chamar<{ id: number; numero: string }>(
    api,
    'POST',
    `/api/public/${loja.slug}/pedidos`,
    {
      cliente: { nome: 'Rita', telefone: '62981112222' },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens: [{ produtoId, qtd, preferenciaFalta: 'reembolsar' }],
    },
    token,
  )
  await chamar(api, 'POST', '/api/admin/pedidos/confirmar', { numero: feito.numero }, loja.token)
  for (const status of ['em_separacao', 'saiu_para_entrega', 'concluido'])
    await chamar(api, 'PATCH', `/api/admin/pedidos/${feito.id}/status`, { status }, loja.token)
}

test('do fornecedor ao lucro: vincula, pede, envia, anexa, recebe e vê no painel', async ({
  page,
  request,
}, info) => {
  test.setTimeout(180_000)
  const loja = await lojaPronta(request, 'compras')
  const arroz = await produto(request, loja, 'Arroz Tipo 1 5kg', 30)
  const cafe = await produto(request, loja, 'Café Torrado 500g', 20)
  await entrar(page, loja.email)

  // Fornecedor: sem nome não salva; com os dados, aparece na lista.
  await abrir(page, '/admin/fornecedores')
  await apertar(page.getByRole('button', { name: 'Cadastrar' }))
  await expect(page.getByRole('alert')).toContainText('Informe o nome')
  await page.getByLabel('Nome *').fill('Distribuidora São João')
  await page.getByLabel('E-mail').fill('vendas@fornecedor.test')
  await page.getByLabel('Telefone com DDD').fill('62988887777')
  await page.getByLabel('Endereço').fill('Rua 1, 10, Centro')
  await apertar(page.getByRole('button', { name: 'Cadastrar' }))
  const cartao = page.getByTestId('fornecedor')
  await expect(cartao).toContainText('Distribuidora São João')
  await expect(cartao).toContainText('(62) 98888-7777')

  // Vincula o arroz e informa quanto paga.
  await cartao.getByRole('link', { name: 'Produtos de Distribuidora São João' }).click()
  await page.getByLabel('Buscar produto da loja').fill('arroz')
  await page.getByRole('button', { name: /Arroz Tipo 1 5kg/ }).click()
  const vinculado = page.getByTestId('produto-do-fornecedor')
  await expect(vinculado).toHaveCount(1)
  const preco = page.getByLabel('Preço de compra de Arroz Tipo 1 5kg')
  await preco.fill('2100')
  await preco.press('Tab')
  await expect(page.getByText('Preço de Arroz Tipo 1 5kg salvo.')).toBeVisible()
  await expect(vinculado).toContainText('R$ 9,00 de lucro (30%)')

  await info.attach('fornecedor', {
    contentType: 'image/png',
    body: await page.screenshot({ fullPage: true }),
  })

  // Pedido: o fornecedor já vem escolhido e sugere o arroz com o preço; o café entra pela busca.
  await page.getByRole('link', { name: 'Novo pedido' }).click()
  await expect(page).toHaveURL(/\/admin\/compras\/novo/)
  // O endereço muda antes de a tela do fornecedor sair.
  await expect(page.getByRole('button', { name: 'Desvincular Arroz Tipo 1 5kg' })).toHaveCount(0)
  await page.getByRole('button', { name: /Arroz Tipo 1 5kg/ }).click()
  await page.getByLabel('Buscar produto para o pedido').fill('café')
  await page.getByRole('button', { name: /Café Torrado 500g/ }).click()
  await page.getByLabel('Quantidade de Arroz Tipo 1 5kg').fill('10')
  await page.getByLabel('Quantidade de Café Torrado 500g').fill('1.5')
  await apertar(page.getByRole('button', { name: 'Salvar pedido' }))
  await expect(page.getByRole('alert')).toContainText('use quantidade inteira')
  await page.getByLabel('Quantidade de Café Torrado 500g').fill('6')
  await expect(page.getByTestId('total-da-compra')).toHaveText(/R\$\s210,00/)

  // O preço é do produto: editar leva ao campo dele, e a volta traz o pedido como estava.
  await page.getByLabel('Observação').fill('Rascunho que não pode sumir')
  await page.getByRole('link', { name: 'Informar o preço de compra de Café Torrado 500g' }).click()
  await expect(page).toHaveURL(new RegExp(`/admin/produtos/${cafe}\\?compra=novo#preco-de-compra`))
  const precoDoCafe = page.getByLabel(/^Preço de compra/)
  await expect(precoDoCafe).toBeFocused()
  await expect(precoDoCafe).toBeInViewport()
  await page.keyboard.type('1250')
  await info.attach('preco', { contentType: 'image/png', body: await page.screenshot() })
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/admin\/compras\/novo/)
  await expect(page.getByLabel('Observação')).toHaveValue('Rascunho que não pode sumir')
  await expect(page.getByLabel('Quantidade de Arroz Tipo 1 5kg')).toHaveValue('10')
  await expect(page.getByRole('link', { name: /R\$\s12,50, editar o preço/ })).toBeVisible()
  await expect(page.getByTestId('total-da-compra')).toHaveText(/R\$\s285,00/)
  await info.attach('novo', {
    contentType: 'image/png',
    body: await page.screenshot({ fullPage: true }),
  })
  await apertar(page.getByRole('button', { name: 'Salvar pedido' }))
  await expect(page).toHaveURL(/\/admin\/compras\/\d+$/)
  await expect(page.getByTestId('situacao')).toHaveText('Rascunho')

  // Mudança por salvar trava o envio.
  const whatsapp = page.getByRole('button', { name: /^WhatsApp/ })
  await expect(whatsapp).toBeEnabled()
  await page.getByLabel('Observação').fill('Entregar pela manhã')
  await expect(whatsapp).toBeDisabled()
  await apertar(page.getByRole('button', { name: 'Salvar mudanças' }))
  await expect(page.getByText('Pedido salvo.')).toBeVisible()

  // Preço que muda no produto muda no pedido ainda aberto, sem precisar salvar o pedido.
  const precoDoArroz = page.getByRole('link', { name: /editar o preço de compra de Arroz/ })
  for (const [digitado, total] of [
    ['2200', '295,00'],
    ['2100', '285,00'],
  ] as const) {
    await precoDoArroz.click()
    await expect(page.getByLabel(/^Preço de compra/)).toBeFocused()
    await page.keyboard.type(digitado)
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('total-da-compra')).toContainText(total)
    await expect(page.getByRole('button', { name: 'Salvar mudanças' })).toBeDisabled()
  }

  // Preço combinado com o fornecedor: entra no total, e o próximo pedido a ele já lembra.
  await apertar(page.getByRole('button', { name: /^Combinar outro preço de Café/ }))
  await expect(page.getByLabel('Preço combinado de Café Torrado 500g')).toBeFocused()
  await page.keyboard.type('1100')
  await expect(page.getByTestId('total-da-compra')).toContainText('276,00')
  await apertar(page.getByRole('button', { name: 'Salvar mudanças' }))
  await expect(page.getByText('Pedido salvo.')).toBeVisible()
  await info.attach('combinado', {
    contentType: 'image/png',
    body: await page.screenshot({ fullPage: true }),
  })
  const deste = page.url()
  await abrir(page, '/admin/compras/novo')
  await page.getByRole('combobox').first().click()
  await page.getByRole('option', { name: 'Distribuidora São João' }).click()
  await page.getByLabel('Buscar produto para o pedido').fill('café')
  await page.getByRole('button', { name: /Café Torrado 500g/ }).click()
  await expect(page.getByLabel('Preço combinado de Café Torrado 500g')).toHaveValue(/11,00/)
  // Tirado, volta o do produto.
  await abrir(page, deste)
  await apertar(page.getByRole('button', { name: /^Usar o preço do produto em Café/ }))
  await expect(page.getByTestId('total-da-compra')).toContainText('285,00')
  await apertar(page.getByRole('button', { name: 'Salvar mudanças' }))
  await expect(page.getByText('Pedido salvo.')).toBeVisible()

  // WhatsApp: a mensagem não leva preço, a menos que a loja escolha.
  await apertar(whatsapp)
  const mensagem = page.getByTestId('mensagem-whatsapp')
  await expect(mensagem).toContainText('Arroz Tipo 1 5kg')
  await expect(mensagem).toContainText('Entregar pela manhã')
  await expect(mensagem).not.toContainText('R$')
  await expect(mensagem.getByRole('link', { name: 'Abrir no WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/5562988887777\?text=/,
  )
  await expect(page.getByTestId('situacao')).toHaveText('Enviado')
  await page.getByLabel('Mostrar preços na mensagem').press('Space')
  await apertar(whatsapp)
  await expect(mensagem).toContainText('285,00')

  // Arquivos: PDF e foto entram, executável com nome de PDF não; o download devolve o mesmo arquivo.
  await page.getByTestId('anexar').setInputFiles([
    { name: 'Nota fiscal – março.pdf', mimeType: 'application/pdf', buffer: PDF },
    { name: 'comprovante.png', mimeType: 'image/png', buffer: PNG },
    { name: 'golpe.pdf', mimeType: 'application/pdf', buffer: Buffer.from('MZ<script>') },
  ])
  await expect(page.getByTestId('contagem-anexos')).toHaveText('2 de 15')
  await expect(page.getByRole('alert')).toContainText('golpe.pdf')
  const baixar = page.getByRole('link', { name: 'Baixar Nota fiscal – março.pdf' })
  const [download] = await Promise.all([page.waitForEvent('download'), baixar.click()])
  expect(download.suggestedFilename()).toBe('Nota fiscal – março.pdf')
  expect(await readFile(await download.path())).toEqual(PDF)
  const visitante = await page.context().browser()!.newContext()
  const semLogin = await visitante.request.get(
    new URL((await baixar.getAttribute('href')) ?? '', page.url()).href,
  )
  expect(semLogin.status()).toBe(401)
  await visitante.close()
  await page.getByTestId('anexar').setInputFiles(
    Array.from({ length: 14 }, (_, i) => ({
      name: `extra-${i}.pdf`,
      mimeType: 'application/pdf',
      buffer: PDF,
    })),
  )
  await expect(page.getByRole('alert')).toContainText('até 15 arquivos')
  await apertar(page.getByRole('button', { name: /^Remover comprovante/ }))
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }))
  await expect(page.getByTestId('contagem-anexos')).toHaveText('1 de 15')
  await info.attach('compra', {
    contentType: 'image/png',
    body: await page.screenshot({ fullPage: true }),
  })

  // Recebido.
  await apertar(page.getByRole('button', { name: 'Marcar como recebido' }))
  await expect(page.getByTestId('situacao')).toHaveText('Recebido')
  await expect(page.getByRole('button', { name: 'Salvar mudanças' })).toHaveCount(0)
  await abrir(page, `/admin/produtos/${cafe}`)
  const compra = page.getByTestId('compra-do-produto')
  await expect(compra.getByLabel(/Preço de compra/)).toHaveValue(/12,50/)
  await expect(compra.getByTestId('margem')).toContainText('7,50')

  // Painel: 2 arroz (60 − 42) + 3 café (60 − 37,50) = 40,50 de lucro.
  await vender(request, loja, arroz, 2)
  await vender(request, loja, cafe, 3)
  await abrir(page, '/admin')
  const resultado = page.getByTestId('resultado')
  await expect(resultado).toContainText(/R\$\s120,00/)
  await expect(resultado).toContainText(/R\$\s40,50/)
  await expect(resultado.getByTestId('mais-vendidos').getByRole('listitem')).toHaveText([
    /Café Torrado 500g\s*3 un/,
    /Arroz Tipo 1 5kg\s*2 un/,
  ])
  await expect(resultado.getByTestId('sem-custo')).toHaveCount(0)
  await info.attach('painel', {
    contentType: 'image/png',
    body: await page.screenshot({ fullPage: true }),
  })

  // O cardápio não conta quanto a loja paga.
  const cardapio = await page.request.get(`/${loja.slug}`)
  expect(await cardapio.text()).not.toMatch(/precoCompra|São João/)
})

test('atendente e loja pública não veem compras nem lucro', async ({ page, request }) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'semcompra')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 30)
  await chamar(
    request,
    'POST',
    '/api/admin/atendentes',
    { nome: 'Bruna', usuario: 'bruna', senha: SENHA },
    loja.token,
  )
  const { codigoEmpresa } = await chamar<{ codigoEmpresa: string }>(
    request,
    'GET',
    '/api/admin/atendentes/acesso',
    undefined,
    loja.token,
  )
  await abrir(page, '/login')
  await page.getByTestId('perfil-atendente').click()
  await page.getByLabel('Código da empresa').fill(codigoEmpresa)
  await page.getByLabel('Usuário').fill('bruna')
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).toHaveURL(/\/admin/)
  await abrir(page, '/admin')
  await expect(page.getByRole('link', { name: /Avaliações/ }).first()).toBeAttached()
  await expect(page.getByRole('link', { name: /Fornecedores|Compras/ })).toHaveCount(0)
  await expect(page.getByTestId('resultado')).toHaveCount(0)
  for (const caminho of ['/admin/fornecedores', '/admin/compras']) {
    await page.goto(caminho)
    await expect(page).toHaveURL(/\/admin\/pedidos/)
  }
  const bloqueada = await page.evaluate(
    async () => (await fetch('/api/admin/compras/resultado?dias=30')).status,
  )
  expect(bloqueada).toBe(403)

  await page.context().clearCookies()
  await tornarPublica(request, loja)
  await entrar(page, loja.email)
  await abrir(page, '/admin')
  await expect(page.getByRole('link', { name: /Fornecedores|Compras/ })).toHaveCount(0)
  await expect(page.getByTestId('resultado')).toHaveCount(0)
  await abrir(page, '/admin/fornecedores')
  await expect(page.getByText('Loja pública não tem fornecedor')).toBeVisible()
})
