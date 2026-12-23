import { expect, test, type Page } from '@playwright/test'

import {
  abrir,
  apertar,
  chamar,
  entrar,
  idUnico,
  lojaPronta,
  PLATAFORMA_EMAIL,
  PLATAFORMA_SENHA,
  produto,
  semAbrirJanelas,
  semBack,
  SENHA,
  tornarPublica,
} from './support'

test.skip(semBack, 'Precisa do back: use scripts/e2e.sh')

/** Um JPEG de verdade, desenhado no próprio navegador do teste. */
async function imagem(page: Page, nome: string) {
  const base64 = await page.evaluate(() => {
    const tela = document.createElement('canvas')
    tela.width = 900
    tela.height = 600
    const pincel = tela.getContext('2d')!
    pincel.fillStyle = '#155c3b'
    pincel.fillRect(0, 0, 900, 600)
    return tela.toDataURL('image/jpeg').split(',')[1]!
  })
  return { name: nome, mimeType: 'image/jpeg', buffer: Buffer.from(base64, 'base64') }
}

test('quem cria a loja muda as seções sugeridas antes de criar', async ({ page }) => {
  test.setTimeout(120_000)
  const slug = `e2e-secoes-${idUnico()}`
  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma/tenants/novo')
  await page.getByLabel('Nome da loja').fill('Loja das seções')
  await page.getByLabel('Slug').fill(slug)
  await page.getByLabel('Nome do administrador').fill('Lia')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha inicial').fill(SENHA)

  const secoes = page.getByTestId('secoes-sugeridas')
  await secoes.locator('summary').click()
  await expect(secoes.getByLabel('Nome da 1ª seção')).toHaveValue('Oferta do dia')
  await secoes.getByRole('switch', { name: 'Mostrar Pizzas' }).click()
  await secoes.getByRole('button', { name: 'Descer Oferta do dia' }).click()
  await expect(secoes.getByLabel('Nome da 2ª seção')).toHaveValue('Oferta do dia')
  await expect(secoes.getByRole('button', { name: 'Descer Oferta do dia' })).toBeFocused()
  await secoes.getByLabel('Nome da 2ª seção').fill('')
  await apertar(page.getByRole('button', { name: 'Cadastrar loja' }))
  await expect(page.getByRole('alert')).toContainText('Dê um nome a todas as seções')
  await secoes.getByLabel('Nome da 2ª seção').fill('Só hoje')
  await apertar(page.getByRole('button', { name: 'Cadastrar loja' }))
  await expect(page).toHaveURL(/\/plataforma\/tenants$/)

  // A loja nasce com o que foi escolhido; o que ela mudar depois é no painel dela.
  await page.context().clearCookies()
  await entrar(page, `${slug}@teste.local`)
  await abrir(page, '/admin/secoes')
  await expect(page.getByLabel('Nome da 2ª seção')).toHaveValue('Só hoje')
  await expect(page.getByRole('switch', { name: 'Mostrar Pizzas' })).not.toBeChecked()
  await expect(page.getByRole('switch', { name: 'Mostrar Só hoje' })).toBeChecked()
  await expect(page.getByRole('button', { name: 'Tudo salvo' })).toBeDisabled()
})

test('a loja cadastra seção, capa, carrossel e cupom, e o cliente vê e usa', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(180_000)
  const loja = await lojaPronta(request, 'divulga')
  for (let i = 1; i <= 25; i++)
    await produto(request, loja, i <= 3 ? `Panetone ${i}` : `Arroz ${i}`, 20)

  // Nada aparece antes de cadastrar, a não ser os ícones das seções com que a loja nasceu.
  const cliente = await (await browser.newContext(test.info().project.use)).newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  const icones = cliente.getByTestId('icones')
  await expect(icones.getByRole('link', { name: 'Mercearia' })).toBeVisible()
  await expect(cliente.getByTestId('cupons')).toHaveCount(0)
  await expect(cliente.getByTestId('carrossel')).toHaveCount(0)
  await expect(cliente.getByTestId('capa')).toHaveCount(0)

  await entrar(page, loja.email)
  await test.step('seção própria, com imagem no ícone', async () => {
    await abrir(page, '/admin/secoes')
    await page.getByLabel('Nome da seção', { exact: true }).fill('Natal da casa')
    await page.getByLabel('O que procurar').fill('panetone')
    await apertar(page.getByRole('button', { name: 'Adicionar seção' }))
    await expect(page.getByLabel('Nome da 1ª seção')).toHaveValue('Natal da casa')
    // Trocar a imagem salva a lista junto.
    await page
      .getByLabel('Trocar a imagem do ícone de Natal da casa')
      .setInputFiles(await imagem(page, 'icone.jpg'))
    await expect(page.getByText('Imagem do ícone trocada.')).toBeVisible()
    await page
      .getByLabel('Trocar a imagem do ícone de Natal da casa')
      .setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<svg/>') })
    await expect(page.getByRole('alert')).toContainText('Não foi possível usar essa imagem')
  })

  await test.step('carrossel e capa', async () => {
    await abrir(page, '/admin/banners')
    await apertar(page.getByRole('button', { name: 'Criar banner' }))
    await expect(page.getByRole('alert')).toContainText('Escolha a imagem.')
    await page.getByTestId('banner-imagem').setInputFiles(await imagem(page, 'faixa.jpg'))
    await page.getByLabel('Descrição da imagem').fill('Panetones em oferta')
    await page.getByLabel('Ao tocar, abre').selectOption('BUSCA')
    await page.getByLabel('O que buscar').fill('panetone')
    await apertar(page.getByRole('button', { name: 'Criar banner' }))
    await expect(page.getByText('Banner salvo.')).toBeVisible()

    await page.getByLabel('Onde aparece').selectOption('CAPA')
    await page.getByTestId('banner-secao').selectOption({ label: 'Natal da casa' })
    await page.getByTestId('banner-imagem').setInputFiles(await imagem(page, 'capa.jpg'))
    await page.getByLabel('Descrição da imagem').fill('Capa de Natal')
    await page.getByLabel('Ao tocar, abre').selectOption('PRODUTO')
    await page.getByLabel('Produto que o banner abre').fill('panetone 2')
    await page.getByRole('button', { name: 'Panetone 2', exact: true }).click()
    await apertar(page.getByRole('button', { name: 'Criar banner' }))
    await expect(page.getByTestId('banner')).toHaveCount(2)
    await expect(page.getByTestId('banner').getByText('No ar')).toHaveCount(2)
  })

  await test.step('cupom', async () => {
    await abrir(page, '/admin/cupons')
    await page.getByLabel('Desconto (R$)').fill('5000')
    await page.getByLabel('Pedido mínimo').fill('4000')
    await apertar(page.getByRole('button', { name: 'Criar cupom' }))
    await expect(page.getByRole('alert')).toContainText('menor que o valor minimo')
    await page.getByLabel('Desconto (R$)').fill('500')
    await apertar(page.getByRole('button', { name: 'Criar cupom' }))
    await expect(page.getByTestId('cupom')).toContainText('No ar')
  })

  await test.step('o cliente vê tudo na página inicial', async () => {
    await abrir(cliente, `/${loja.slug}`)
    await expect(cliente.getByTestId('cupons')).toContainText(/Economize R\$\s5\s*Acima de R\$\s40/)
    await expect(icones.getByRole('link').first()).toHaveText('Natal da casa')
    const secao = cliente.getByRole('region', { name: 'Natal da casa' })
    await expect(secao.getByRole('button', { name: /^Ver detalhes de Panetone/ })).toHaveCount(3)
    await expect(secao.getByRole('link', { name: 'Capa de Natal' })).toHaveAttribute(
      'href',
      new RegExp(`/${loja.slug}/produto/\\d+`),
    )
    expect(
      await cliente.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)

    // O banner abre a busca; apagar o texto volta à página inicial, e o banner funciona de novo.
    const faixa = cliente
      .getByTestId('carrossel')
      .getByRole('link', { name: 'Panetones em oferta' })
    await faixa.click()
    await expect(cliente.getByRole('heading', { name: 'Busca por “panetone”' })).toBeVisible()
    await expect(cliente.getByRole('button', { name: /^Ver detalhes de / })).toHaveCount(3)
    await cliente.getByRole('button', { name: 'Limpar busca' }).click()
    await expect(secao).toBeVisible()
    await faixa.click()
    await expect(cliente).toHaveURL(/busca=panetone/)
    await cliente.goBack()
    await expect(secao).toBeVisible()
  })

  await test.step('o desconto entra sozinho e vai no pedido', async () => {
    const adicionar = cliente
      .getByRole('region', { name: 'Natal da casa' })
      .getByRole('button', { name: 'Adicionar Panetone 1' })
    await adicionar.click()
    const meta = cliente.getByTestId('meta-da-sacola')
    await expect(meta).toHaveText(/Adicione R\$\s20,00 e economize R\$\s5/)
    await adicionar.click()
    await expect(meta).toHaveText('Cupom de desconto aplicado')
    await cliente.getByRole('link', { name: /Ver carrinho com/ }).click()
    await expect(cliente.getByTestId('desconto-cupom')).toContainText('5,00')
    await expect(cliente.getByRole('button', { name: /Continuar/ })).toContainText('35,00')

    await cliente.getByRole('button', { name: /Continuar/ }).click()
    await cliente.getByLabel('Nome').fill('Ana Cliente')
    await cliente.getByLabel('Telefone').fill('62988887777')
    await cliente.getByText('Retirada', { exact: true }).click()
    await cliente.getByText('Dinheiro', { exact: true }).click()
    await apertar(cliente.getByRole('button', { name: 'Continuar', exact: true }))
    await apertar(cliente.getByRole('button', { name: 'Revisar pedido' }))
    await expect(cliente.getByTestId('desconto-cupom')).toContainText('5,00')
    await apertar(cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
    await expect(cliente).toHaveURL(/\/pedido\//)
    await expect(cliente.getByTestId('desconto-cupom')).toContainText(/5,00.*acima de R\$\s40,00/s)
    await expect(cliente.getByText(/R\$\s35,00/)).toBeVisible()
  })

  await test.step('na loja pública o cupom some e não dá para criar', async () => {
    await tornarPublica(request, loja)
    await abrir(cliente, `/${loja.slug}`)
    await expect(cliente.getByTestId('carrossel')).toBeVisible()
    await expect(cliente.getByTestId('cupons')).toHaveCount(0)
    await abrir(page, '/admin/cupons')
    await expect(page.getByText('Loja pública não tem cupom')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Criar cupom' })).toHaveCount(0)
    await expect(page.locator('a[href="/admin/cupons"]')).toHaveCount(0)
  })

  await test.step('quem não é da loja não envia imagem pelo site', async () => {
    const [banner] = await chamar<{ id: number }[]>(
      request,
      'GET',
      '/api/admin/banners',
      undefined,
      loja.token,
    )
    const recusado = await cliente.request.post(`/api/admin/banners/${banner!.id}/imagem`, {
      multipart: { arquivo: await imagem(page, 'invasor.jpg') },
    })
    expect(recusado.status()).toBe(401)
  })
  await cliente.context().close()
})
