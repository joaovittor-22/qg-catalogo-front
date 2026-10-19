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
 * Gestão do pedido pelas telas: retirada no local, o cliente volta e edita o pedido pendente
 * (mesmo número), a loja confirma, marca o que faltou, envia o resumo, muda o status até
 * concluir; outro pedido é cancelado com motivo e o cliente vê.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('retirada: cliente edita o pedido pendente; loja confere, envia o resumo e conclui', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(150_000)
  const loja = await lojaPronta(request, 'gestao')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await produto(request, loja, 'Café Torrado 500g', 20)

  const cliente = await browser.newPage()
  await semAbrirJanelas(cliente)
  const adicionar = (nome: string) =>
    cliente.locator(`button[aria-label^="Adicionar ${nome}"] >> visible=true`).first()

  // Pedido: retirada no local, dinheiro.
  await abrir(cliente, `/${loja.slug}`)
  await cliente.getByRole('button', { name: 'Todos' }).click()
  await adicionar('Arroz').dispatchEvent('click')
  await adicionar('Café').dispatchEvent('click')
  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Rita Cliente')
  await cliente.getByLabel('Telefone').fill('62981115555')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText('Dinheiro', { exact: true }).click()
  const criar = cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })
  for (let passo = 0; passo < 3 && !(await criar.isVisible()); passo++) {
    await apertar(cliente.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await cliente.waitForTimeout(400)
  }
  await apertar(criar)
  await expect(cliente).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  const numero = new URL(cliente.url()).pathname.split('/').pop() ?? ''
  const link = cliente.url()

  // Cliente volta e edita: mais um café; o número continua o mesmo.
  const salvar = cliente.getByRole('button', { name: 'Salvar alterações e abrir WhatsApp' })
  await cliente.getByRole('button', { name: 'Editar pedido' }).click()
  await abrir(cliente, `/${loja.slug}`)
  await cliente.getByRole('button', { name: 'Todos' }).click()
  await adicionar('Café').dispatchEvent('click')
  await abrir(cliente, `/${loja.slug}/checkout`)
  for (let passo = 0; passo < 3 && !(await salvar.isVisible()); passo++) {
    await apertar(cliente.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await cliente.waitForTimeout(400)
  }
  await apertar(salvar)
  await expect(cliente).toHaveURL(new RegExp(`/pedido/${numero}`))
  expect((await janelasAbertas(cliente)).join(' ')).toContain(numero)

  // Loja confirma pelo número e abre o pedido.
  await semAbrirJanelas(page)
  await entrar(page, loja.email)
  await abrir(page, '/admin/pedidos')
  await page.getByLabel('Número do pedido').fill(numero)
  await page.getByLabel('Número do pedido').press('Enter')
  await expect(page.getByText(`#${numero} · Rita Cliente`)).toBeVisible()
  await expect(page.getByText('2× Café Torrado 500g')).toBeVisible()
  await apertar(page.getByRole('button', { name: 'Confirmar recebimento' }))
  await expect(page.getByText(`Pedido #${numero} confirmado`)).toBeVisible()
  const cartao = page.getByRole('link').filter({ hasText: `Pedido #${numero}` })
  await abrir(page, (await cartao.getAttribute('href')) ?? '')
  await expect(page.getByText('Retirada no local')).toBeVisible()

  // Conferência: o café faltou; o total cai para o arroz (R$ 25,00).
  const itemCafe = page
    .locator('div')
    .filter({ hasText: /^2× Café Torrado 500g/ })
    .first()
  await expect(itemCafe).toBeVisible()
  await page.getByRole('button', { name: 'Faltou' }).nth(1).click()
  await apertar(page.getByRole('button', { name: 'Salvar conferência' }))
  await expect(page.locator('aside').filter({ hasText: 'Resumo' })).toContainText('25,00')

  // Envia o resumo pelo WhatsApp (sem abrir de verdade).
  await page.getByRole('button', { name: 'Enviar resumo' }).click()
  expect((await janelasAbertas(page)).join(' ')).toContain('wa.me')

  // Status até concluir.
  await apertar(page.getByRole('button', { name: 'Iniciar separação' }))
  await apertar(page.getByRole('button', { name: 'Saiu para entrega' }))
  await apertar(page.getByRole('button', { name: 'Concluir pedido' }))
  await expect(page.getByText(/Concluídos?/).first()).toBeVisible()

  await abrir(cliente, link)
  await expect(cliente.getByText('Pedido finalizado')).toBeVisible()
  await expect(cliente.getByText('Retirado', { exact: true })).toBeVisible()
  await cliente.close()
})

test('loja cancela o pedido com motivo e o cliente vê o motivo', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'cancela')
  await produto(request, loja, 'Feijão Carioca 1kg', 30)

  const cliente = await browser.newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  await cliente
    .locator('button[aria-label^="Adicionar Feijão"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Davi Cliente')
  await cliente.getByLabel('Telefone').fill('62981116666')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText('Dinheiro', { exact: true }).click()
  const criar = cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })
  for (let passo = 0; passo < 3 && !(await criar.isVisible()); passo++) {
    await apertar(cliente.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await cliente.waitForTimeout(400)
  }
  await apertar(criar)
  await expect(cliente).toHaveURL(/\/pedido\/[A-Z0-9]{6}/)
  const numero = new URL(cliente.url()).pathname.split('/').pop() ?? ''
  const link = cliente.url()

  await entrar(page, loja.email)
  await abrir(page, '/admin/pedidos')
  await page.getByLabel('Número do pedido').fill(numero)
  await page.getByLabel('Número do pedido').press('Enter')
  await apertar(page.getByRole('button', { name: 'Confirmar recebimento' }))
  await expect(page.getByText(`Pedido #${numero} confirmado`)).toBeVisible()
  const cartao = page.getByRole('link').filter({ hasText: `Pedido #${numero}` })
  await abrir(page, (await cartao.getAttribute('href')) ?? '')

  await page.getByRole('button', { name: 'Cancelar pedido' }).first().click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Motivo').fill('Acabou o feijão no estoque.')
  await dialogo.getByRole('button', { name: 'Confirmar cancelamento' }).click()
  await expect(page.getByText(/Cancelados?/).first()).toBeVisible()

  await abrir(cliente, link)
  await expect(cliente.getByText('Acabou o feijão no estoque.')).toBeVisible()
  await cliente.close()
})
