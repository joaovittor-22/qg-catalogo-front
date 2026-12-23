import { expect, test } from '@playwright/test'
import {
  abrir,
  apertar,
  entrar,
  lojaPronta,
  PLATAFORMA_EMAIL,
  PLATAFORMA_SENHA,
  produto,
  semBack,
  tornarPublica,
} from './support'

/**
 * Tipo da loja. Pública: não vende, e o cliente é avisado de que os preços são uma média no "i" ao
 * lado do preço, no produto, na sacola e na revisão. Privada (o padrão): vende e não mostra aviso
 * nenhum. O super admin troca o tipo pela tela, e o aviso não depende do nome nem do endereço.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('a loja pública avisa que não vende, do cardápio à revisão', async ({ page, request }) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'publica')
  await tornarPublica(request, loja)
  const arroz = await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  const aviso = page.getByTestId('aviso-loja-referencia')

  await abrir(page, `/${loja.slug}`)
  const duvida = page.getByRole('button', { name: /^Sobre o preço de / }).first()
  const dica = page.getByTestId('dica-preco')
  await expect(duvida).toBeVisible()
  // Não vende nem entrega: sem horário e sem prazo no topo.
  await expect(page.getByText('Aberto agora')).toHaveCount(0)
  await expect(page.getByText(/\d+–\d+\s*min/)).toHaveCount(0)
  await expect(aviso).toHaveCount(0)
  await expect(dica).toHaveCount(0)
  // Tocar no "i" mostra a dica sem abrir o produto; tocar de novo ou Esc fecha.
  await expect(async () => {
    await duvida.click()
    await expect(dica).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(dica).toContainText('valor médio em lojas')
  await expect(dica).toContainText('Esta página não vende')
  await expect(dica).toContainText('loja de terceiros')
  await duvida.click()
  await expect(dica).toHaveCount(0)
  await duvida.press('Enter')
  await expect(dica).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dica).toHaveCount(0)
  await expect(duvida).toBeFocused()
  const alvo = await duvida.boundingBox()
  expect(alvo?.width).toBeGreaterThanOrEqual(44)
  expect(alvo?.height).toBeGreaterThanOrEqual(44)

  await page
    .locator('button[aria-label^="Adicionar "] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(page, `/${loja.slug}/produto/${arroz}`)
  await expect(aviso).toContainText('Preços de referência')
  await abrir(page, `/${loja.slug}/carrinho`)
  await expect(aviso).toContainText('Preços de referência')

  await abrir(page, `/${loja.slug}/checkout`)
  await page.getByLabel('Nome').fill('Bia Cliente')
  await page.getByLabel('Telefone').fill('62981117777')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Dinheiro', { exact: true }).click()
  const revisao = page.getByRole('heading', { name: 'Revise seu pedido' })
  for (let passo = 0; passo < 3 && !(await revisao.isVisible()); passo++) {
    await apertar(page.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await page.waitForTimeout(400)
  }
  await expect(revisao).toBeVisible()
  await expect(aviso).toContainText('Esta página não vende')
})

test('super admin muda o tipo pela tela: os avisos aparecem na pública e somem na privada', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'tipo')
  const arroz = await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  const cliente = await browser.newPage()
  const avisos = async (quantos: number) => {
    await abrir(cliente, `/${loja.slug}`)
    await expect(cliente.getByRole('heading', { name: 'Escolha seus produtos' })).toBeVisible()
    await expect(cliente.getByRole('button', { name: /^Sobre o preço de / })).toHaveCount(quantos)
    await expect(cliente.getByText('Aberto agora')).toHaveCount(quantos ? 0 : 1)
    await abrir(cliente, `/${loja.slug}/produto/${arroz}`)
    await expect(cliente.getByRole('heading', { name: 'Arroz Tipo 1 5kg' }).first()).toBeVisible()
    await expect(cliente.getByTestId('aviso-loja-referencia')).toHaveCount(quantos)
  }
  await avisos(0)

  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma/tenants')
  const cartao = page.getByTestId(`loja-${loja.slug}`)
  await expect(cartao).toContainText('Privada')
  await cartao.getByRole('button', { name: 'Tornar pública' }).click()
  await expect(page.getByRole('dialog')).toContainText('deixa de vender')
  await page.getByTestId('confirmar-tipo-loja').click()
  await expect(cartao).toContainText('Pública')
  await avisos(1)

  await cartao.getByRole('button', { name: 'Tornar privada' }).click()
  await expect(page.getByRole('dialog')).toContainText('passa a vender')
  await page.getByTestId('confirmar-tipo-loja').click()
  await expect(cartao).toContainText('Privada')
  await avisos(0)
  await cliente.close()
})
