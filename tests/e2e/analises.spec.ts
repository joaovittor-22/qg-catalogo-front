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
} from './support'

test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('o super admin vê o que as pessoas fizeram na loja, e a situação do servidor', async ({
  page,
  request,
  browser,
  isMobile,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'analise')
  await produto(request, loja, 'Arroz Agulhinha 5kg', 28)

  // Uma pessoa entra, recarrega, abre um produto, põe no carrinho e busca algo que não há.
  const visitante = await browser.newContext()
  const loja1 = await visitante.newPage()
  const avisos: string[] = []
  loja1.on('response', (r) => {
    if (r.url().endsWith('/uso')) avisos.push(`${r.status()} ${r.request().postData()}`)
  })
  await abrir(loja1, `/${loja.slug}`)
  await abrir(loja1, `/${loja.slug}`)
  await apertar(loja1.getByRole('button', { name: 'Ver detalhes de Arroz Agulhinha 5kg' }))
  await apertar(loja1.getByRole('dialog').getByRole('button', { name: /^Adicionar/ }))
  await loja1.getByPlaceholder('O que você procura hoje?').pressSequentially('xilofone', {
    delay: 60,
  })
  await expect.poll(() => avisos.length, { timeout: 10_000 }).toBe(4)
  expect(avisos.every((aviso) => aviso.startsWith('204'))).toBe(true)
  await visitante.close()

  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma/analises')
  await apertar(page.getByRole('combobox').nth(1))
  const lojas = page.waitForResponse(
    (r) => r.url().includes('/analises') && r.url().includes('loja='),
  )
  await page.getByRole('option', { name: 'Loja analise' }).last().click()
  await lojas
  await expect(page.getByTestId('analise-visitantes')).toHaveText('1')
  await expect(page.getByTestId('analise-sem-resultado')).toHaveText('1')
  await expect(page.getByTestId('lista-sem-resultado')).toContainText('xilofone')
  await expect(page.getByTestId('lista-carrinho')).toContainText('Arroz Agulhinha 5kg')
  await expect(page.getByTestId('funil')).toContainText('100%')

  await abrir(page, '/plataforma/servidor')
  await expect(page.getByTestId('situacao')).toBeVisible()
  // O menu do celular tem mais itens do que cabem: rola de lado, sem alargar a página.
  if (isMobile) {
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(sobra).toBeLessThanOrEqual(0)
  }
})
