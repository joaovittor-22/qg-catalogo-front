import { expect, test } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  janelasAbertas,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
} from './support'

/**
 * Voucher (Cartão alimentação): nasce desligado, a loja liga nos dados da empresa e só então o
 * cliente pode escolher. O nome vai por extenso na mensagem, no acompanhamento e no painel.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const VOUCHER = 'Voucher (Cartão alimentação)'

test('a loja liga o voucher no painel e o cliente paga com ele', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'voucher')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)

  const cliente = await (await browser.newContext()).newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  await cliente
    .locator('button[aria-label^="Adicionar Arroz"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(cliente, `/${loja.slug}/checkout`)
  await expect(cliente.getByText('Dinheiro', { exact: true })).toBeVisible()
  await expect(cliente.getByText(VOUCHER)).toHaveCount(0)

  await entrar(page, loja.email)
  await abrir(page, '/admin/empresa')
  const opcao = page.getByLabel(VOUCHER)
  await expect(opcao).not.toBeChecked()
  await expect(opcao).toBeDisabled()
  await apertar(page.getByRole('button', { name: 'Editar dados' }))
  await opcao.focus()
  await opcao.press('Space')
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByText('Dados atualizados com sucesso.')).toBeVisible()
  await abrir(page, '/admin/empresa')
  await expect(page.getByLabel(VOUCHER)).toBeChecked()

  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Bia Cliente')
  await cliente.getByLabel('Telefone').fill('62981117777')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText(VOUCHER, { exact: true }).click()
  const criar = cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })
  for (let passo = 0; passo < 3 && !(await criar.isVisible()); passo++) {
    await apertar(cliente.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await cliente.waitForTimeout(400)
  }
  await expect(cliente.getByText(VOUCHER)).toBeVisible()
  await apertar(criar)
  await expect(cliente).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  await expect(cliente.getByText(VOUCHER)).toBeVisible()
  const [link] = await janelasAbertas(cliente)
  expect(new URL(link ?? '').searchParams.get('text')).toContain(`Pagamento: ${VOUCHER}`)

  const numero = new URL(cliente.url()).pathname.split('/').pop() ?? ''
  await chamar(request, 'POST', '/api/admin/pedidos/confirmar', { numero }, loja.token)
  await abrir(page, '/admin/pedidos')
  await expect(page.getByText(VOUCHER)).toBeVisible()
})
