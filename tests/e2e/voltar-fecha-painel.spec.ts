import { expect, test } from '@playwright/test'
import { abrir, apertar, lojaPronta, produto, semBack } from './support'

/** O "voltar" do celular fecha o painel que está aberto, e não a página. */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('voltar fecha o produto, o menu e as marcas, e a página continua onde estava', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'voltar')
  const nomes = Array.from({ length: 14 }, (_, i) => `Sabão ${String(i + 1).padStart(2, '0')}`)
  for (const nome of nomes) await produto(request, loja, nome, 8)
  await abrir(page, `/${loja.slug}/listas`)
  await abrir(page, `/${loja.slug}`)
  const painel = page.getByRole('dialog')
  const altura = () => page.evaluate(() => Math.round(window.scrollY))

  const item = page.getByRole('button', { name: 'Ver detalhes de Sabão 12' })
  // Duas vezes: abrir de novo volta a valer.
  for (let vez = 0; vez < 2; vez++) {
    await item.click()
    await expect(painel).toBeVisible()
    const antes = await altura()
    expect(antes).toBeGreaterThan(0)
    await page.goBack()
    await expect(painel).toHaveCount(0)
    await expect(page).toHaveURL(new RegExp(`/${loja.slug}$`))
    await expect.poll(altura).toBe(antes)
  }

  // Trocar de produto dentro do painel não pede um "voltar" para cada um.
  await item.click()
  await painel
    .getByRole('button', { name: /^Ver detalhes de / })
    .first()
    .click()
  await page.goBack()
  await expect(painel).toHaveCount(0)

  // Fechar pelo X ou adicionando não deixa um "voltar" que não faz nada.
  await item.click()
  await painel.getByRole('button', { name: 'Fechar' }).click()
  await expect(painel).toHaveCount(0)
  await item.click()
  await painel.getByRole('button', { name: /^Adicionar ·/ }).click()
  await expect(painel).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.history.state?.panel ?? '')).toBe('')

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByTestId('menu-da-loja').click()
  await expect(painel).toBeVisible()
  await page.goBack()
  await expect(painel).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}$`))

  // Link dentro do painel: um "voltar" só devolve a loja, e o seguinte sai dela.
  await page.getByTestId('menu-da-loja').click()
  await painel.getByRole('button', { name: 'Salvar nos favoritos' }).click()
  await painel.getByRole('link', { name: 'Ver lojas favoritas' }).click()
  await expect(page).toHaveURL(/\/favoritas$/)
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}$`))
  await expect(page.getByTestId('menu-da-loja')).toBeVisible()
  await expect(painel).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/listas$`))

  await abrir(page, `/${loja.slug}/lista`)
  await apertar(page.getByRole('button', { name: 'Escolher marcas' }))
  await expect(painel).toBeVisible()
  await page.goBack()
  await expect(painel).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/lista$`))
})
