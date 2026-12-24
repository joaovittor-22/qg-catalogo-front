import { expect, test } from '@playwright/test'
import { abrir, apertar, chamar, lojaPronta, produto, semAbrirJanelas, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('salva, importa somando ou substituindo, e o pedido sem login entra no histórico', async ({
  page,
  request,
  browser,
}) => {
  const loja = await lojaPronta(request, 'salvas')
  const arroz = await produto(request, loja, 'Arroz Tipo 1 1kg', 7)
  await produto(request, loja, 'Feijão Carioca 1kg', 8)
  await semAbrirJanelas(page)
  const adicionar = async (nome: string) => {
    await abrir(page, `/${loja.slug}`)
    await page
      .locator(`button[aria-label^="Adicionar ${nome}"] >> visible=true`)
      .first()
      .dispatchEvent('click')
  }
  const itens = page.getByRole('article')
  const listas = page.getByTestId('lista-salva')
  const importar = async (nome: string) =>
    apertar(
      listas.filter({ hasText: nome }).getByRole('button', { name: 'Importar para o carrinho' }),
    )

  // Salvar o carrinho com nome.
  await adicionar('Arroz')
  await abrir(page, `/${loja.slug}/carrinho`)
  await apertar(page.getByRole('button', { name: 'Salvar lista' }))
  await page.getByLabel('Nome da lista').fill('Básico do mês')
  await page.getByLabel('Nome da lista').press('Enter')
  await expect(page.getByText('Lista “Básico do mês” salva.')).toBeVisible()
  await apertar(page.getByRole('button', { name: 'Esvaziar' }))
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }))

  // Ver os produtos e importar somando ao carrinho.
  await adicionar('Feijão')
  await abrir(page, `/${loja.slug}/listas`)
  await apertar(listas.getByRole('button', { name: 'Ver produtos' }))
  await expect(listas).toContainText('Arroz Tipo 1 1kg')
  await expect(listas).toContainText('Total estimado hoje')
  await importar('Básico do mês')
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Adicionar ao carrinho' }))
  await expect(page).toHaveURL(/\/carrinho$/)
  await expect(itens).toHaveCount(2)

  // Importar substituindo.
  await abrir(page, `/${loja.slug}/listas`)
  await importar('Básico do mês')
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Substituir o carrinho' }))
  await expect(page).toHaveURL(/\/carrinho$/)
  await expect(itens).toHaveCount(1)
  await expect(itens).toContainText('Arroz')

  // Pedido sem login.
  await abrir(page, `/${loja.slug}/checkout`)
  await page.getByLabel('Nome').fill('Juliana Cliente')
  await page.getByLabel('Telefone').fill('62981112222')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Dinheiro', { exact: true }).click()
  await apertar(page.getByRole('button', { name: 'Continuar' }))
  await apertar(page.getByRole('button', { name: 'Revisar pedido' }))
  await apertar(page.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]+`))
  const numero = new URL(page.url()).pathname.split('/').pop() ?? ''
  const link = page.url()

  // Fica num cookie que a página não lê, só vai à própria loja e não tem dado pessoal.
  const cookies = await page.context().cookies()
  const cookie = cookies.find((item) => item.name === `historico_${numero}`)
  expect(cookie).toMatchObject({
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: `/api/storefront/${loja.slug}`,
  })
  expect(cookie?.value).toMatch(/^[0-9a-z]+![0-9a-z.-]+$/)

  // Quem só abre o link do pedido não ganha o histórico.
  const outro = await browser.newContext()
  const visita = await outro.newPage()
  await abrir(visita, link)
  await expect(visita.getByText(numero).first()).toBeVisible()
  await abrir(visita, `/${loja.slug}/listas`)
  await expect(visita.getByText('Nenhuma lista salva')).toBeVisible()
  await outro.close()

  // O histórico serve de lista; o que saiu da loja é avisado.
  await abrir(page, `/${loja.slug}/listas`)
  await expect(listas).toHaveCount(2)
  const pedido = listas.filter({ hasText: `Pedido ${numero}` })
  await apertar(pedido.getByRole('button', { name: 'Ver produtos' }))
  await expect(pedido).toContainText('Arroz Tipo 1 1kg')

  // O que já foi comprado entra na base da lista montada.
  await abrir(page, `/${loja.slug}/lista`)
  await expect(page.getByLabel(/Dar preferência ao que já comprei/)).toBeChecked()
  const envio = page.waitForRequest((r) => r.url().endsWith(`/${loja.slug}/list`))
  await apertar(page.getByRole('button', { name: 'Montar e ir para o carrinho' }))
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Substituir o carrinho' }))
  expect((await envio).postDataJSON().conhecidos).toEqual([arroz])

  await chamar(
    request,
    'PUT',
    `/api/admin/produtos/${arroz}`,
    { nome: 'Arroz Tipo 1 1kg', categoriaId: loja.categoriaId, preco: 7, ativo: false },
    loja.token,
  )
  await expect(async () => {
    await abrir(page, `/${loja.slug}/listas`)
    await importar(`Pedido ${numero}`)
    await expect(pedido).toContainText('Nenhum produto desta lista está à venda', { timeout: 2000 })
  }).toPass({ timeout: 30_000 })

  // Apagar: o pedido some do cookie; a lista, do aparelho.
  for (const nome of [`Pedido ${numero}`, 'Básico do mês']) {
    await apertar(page.getByRole('button', { name: `Apagar ${nome}` }))
    await apertar(page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }))
    await expect(listas.filter({ hasText: nome })).toHaveCount(0)
  }
  await abrir(page, `/${loja.slug}/listas`)
  await expect(page.getByText('Nenhuma lista salva')).toBeVisible()
})
