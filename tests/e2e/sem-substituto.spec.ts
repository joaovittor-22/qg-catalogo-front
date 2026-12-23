import { expect, test } from '@playwright/test'
import {
  abrir,
  apertar,
  entrar,
  janelasAbertas,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
} from './support'

/**
 * Produto que a loja não troca (ex.: salgados da padaria): o lojista liga "Sem substituto se faltar"
 * e, no checkout, o cliente não vê substituto nem similar para ele.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('produto sem substituto: o lojista liga e o cliente não escolhe substituto nem similar', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'reembolso')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await produto(request, loja, 'Bolo de Coco 500g', 17)
  await produto(request, loja, 'Salgados Sortidos 500g', 23)

  await entrar(page, loja.email)
  await abrir(page, '/admin/produtos')
  await page.getByRole('link', { name: 'Salgados Sortidos 500g' }).click()
  const regra = page.getByRole('switch', { name: /Sem substituto se faltar/ })
  await expect(regra).not.toBeChecked()
  await regra.click()
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page.getByText('Produto atualizado.')).toBeVisible()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(regra).toBeChecked()

  // Cliente: outro aparelho, sem conta.
  const aparelho = await browser.newContext()
  const cliente = await aparelho.newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  for (const nome of ['Arroz', 'Salgados'])
    await cliente
      .locator(`button[aria-label^="Adicionar ${nome}"] >> visible=true`)
      .first()
      .dispatchEvent('click')
  await cliente.getByRole('button', { name: 'Ver detalhes de Salgados Sortidos 500g' }).click()
  await expect(cliente.getByTestId('so-reembolso')).toContainText('não tem substituto')

  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Juliana Cliente')
  await cliente.getByLabel('Telefone').fill('62981112222')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText('Dinheiro', { exact: true }).click()
  await apertar(cliente.getByRole('button', { name: 'Continuar' }))
  const falta = (nome: RegExp) =>
    cliente.getByRole('article').filter({ has: cliente.getByRole('heading', { name: nome }) })
  await expect(falta(/Arroz/).getByRole('radio')).toHaveCount(3)
  await expect(falta(/Salgados/).getByRole('radio')).toHaveCount(1)
  await expect(falta(/Salgados/).getByRole('radio')).toBeChecked()
  await expect(falta(/Salgados/)).toContainText('Este item não tem substituto')

  // "Em todos" vale para os outros; este continua sem substituto.
  await cliente.getByRole('button', { name: 'Similar em todos' }).click()
  await expect(falta(/Arroz/).getByLabel('Produto similar, de qualquer marca')).toBeChecked()
  await expect(falta(/Salgados/).getByRole('radio')).toBeChecked()

  await apertar(cliente.getByRole('button', { name: 'Revisar pedido' }))
  await apertar(cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
  await expect(cliente).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  const texto = new URL((await janelasAbertas(cliente))[0] ?? '').searchParams.get('text') ?? ''
  const salgados = texto.slice(texto.indexOf('Salgados Sortidos'))
  expect(salgados.split('\n')[1]).toMatch(/Se faltar: retirar da lista/)
  await aparelho.close()
})
