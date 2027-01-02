import { expect, test } from '@playwright/test'
import { abrir, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('digitando, só os produtos já vistos; no Enter, a loja inteira', async ({
  page,
  request,
  isMobile,
}) => {
  const loja = await lojaPronta(request, 'vistos')
  const arroz = await produto(request, loja, 'Arroz Agulhinha 5kg', 28)
  await produto(request, loja, 'Arroz Integral 1kg', 12)
  const cafe = await produto(request, loja, 'Café Torrado 500g', 19)
  const cartoes = page.getByRole('button', { name: /^Ver detalhes de / })
  const sugestoes = page.getByTestId('sugestoes')
  const campo = page.getByPlaceholder('O que você procura hoje?')
  const painel = page.getByRole('dialog')
  const chamadas: string[] = []
  page.on('request', (r) => {
    if (/\/(catalog|products)/.test(r.url())) chamadas.push(r.url())
  })

  // Quem nunca abriu nada não recebe sugestão, e digitar não procura na loja.
  await abrir(page, `/${loja.slug}`)
  chamadas.length = 0
  await campo.pressSequentially('arroz', { delay: 40 })
  await expect(sugestoes.getByRole('button')).toHaveText([/Buscar “arroz” na loja/])
  await page.waitForTimeout(900)
  expect(chamadas).toEqual([])
  await expect(cartoes).toHaveCount(3)

  // Enter procura, e a lista de sugestões sai da frente.
  await campo.press('Enter')
  await expect(page.getByRole('heading', { name: 'Busca por “arroz”' })).toBeVisible()
  await expect(cartoes).toHaveCount(2)
  await expect(sugestoes).toHaveCount(0)
  expect(chamadas).toHaveLength(1)

  // Um produto aberto na loja, outro pelo link dele.
  await page.getByRole('button', { name: 'Ver detalhes de Arroz Agulhinha 5kg' }).click()
  await painel.getByRole('button', { name: 'Fechar' }).click()
  await expect(painel).toHaveCount(0)
  await abrir(page, `/${loja.slug}/produto/${cafe}`)
  await expect
    .poll(async () => (await page.context().cookies()).find((c) => c.name.startsWith('vistos_')))
    .toMatchObject({
      name: `vistos_${loja.slug}`,
      value: `${cafe.toString(36)}.${arroz.toString(36)}`,
      path: `/${loja.slug}`,
      sameSite: 'Lax',
    })

  // De volta, o aparelho lembra: uma consulta só, ao entrar no campo; digitar não faz outra.
  await abrir(page, `/${loja.slug}`)
  chamadas.length = 0
  await campo.click()
  await campo.pressSequentially('rro', { delay: 40 })
  await expect(sugestoes.getByRole('listitem')).toHaveCount(1)
  await expect(sugestoes.getByRole('listitem')).toContainText('Arroz Agulhinha 5kg')
  await expect(sugestoes.getByRole('listitem')).toContainText('R$ 28,00')
  await campo.fill('cafe torr')
  await expect(sugestoes.getByRole('listitem')).toContainText('Café Torrado 500g')
  await page.waitForTimeout(600)
  expect(chamadas).toHaveLength(1)
  await expect(cartoes).toHaveCount(3)

  // Tocar na sugestão abre o produto.
  await sugestoes.getByRole('button', { name: /Café Torrado/ }).click()
  await expect(painel.getByRole('heading', { name: 'Café Torrado 500g' })).toBeVisible()
  await painel.getByRole('button', { name: 'Fechar' }).click()
  await expect(painel).toHaveCount(0)

  // Pelo teclado: seta entra na lista, Esc fecha sem apagar.
  if (!isMobile) {
    await campo.fill('arroz')
    await campo.press('ArrowDown')
    await expect(sugestoes.getByRole('button', { name: /Arroz Agulhinha/ })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(sugestoes).toHaveCount(0)
    await expect(campo).toBeFocused()
    await expect(campo).toHaveValue('arroz')
  }

  // Sem Enter no teclado da tela, a última linha também busca.
  await campo.fill('integral')
  await sugestoes.getByRole('button', { name: /Buscar “integral”/ }).click()
  await expect(cartoes).toHaveCount(1)

  // Apagar o texto termina a busca.
  await page.getByRole('button', { name: 'Limpar busca' }).click()
  await expect(cartoes).toHaveCount(3)
})
