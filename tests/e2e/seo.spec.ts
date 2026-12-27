import { expect, test } from '@playwright/test'
import { abrir, lojaPronta, produto, semBack, tornarPublica } from './support'

/**
 * Buscadores: a página inicial e a da loja se apresentam bem; produto fica de fora (sem link, sem
 * mapa do site e com noindex); e o que não existe responde 404.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('a loja e a página inicial se apresentam; o produto fica fora do buscador', async ({
  page,
  request,
  baseURL,
}) => {
  test.setTimeout(90_000)
  const publica = await lojaPronta(request, 'busca')
  await tornarPublica(request, publica)
  const privada = await lojaPronta(request, 'vende')
  const arroz = await produto(request, publica, 'Arroz Tipo 1 5kg', 25)

  const loja = await page.goto(`/${publica.slug}`)
  expect(loja?.status()).toBe(200)
  expect(loja?.headers()['x-robots-tag']).toBeUndefined()
  await expect(page).toHaveTitle('Loja busca — Lista de compras com preços de mercado')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Loja busca')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    new RegExp(`/${publica.slug}$`),
  )
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /preços médios/)
  const dados = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  )
  expect(dados).toMatchObject({ '@type': 'WebSite', name: 'Loja busca' })
  await expect(page.locator('a[href*="/produto/"]')).toHaveCount(0)

  const pagina = await page.goto(`/${publica.slug}/produto/${arroz}`)
  expect(pagina?.headers()['x-robots-tag']).toBe('noindex')
  await expect(page).toHaveTitle('Arroz Tipo 1 5kg — Bora Nerd Catálogo Virtual')

  const lista = await page.goto(`/${publica.slug}/lista`)
  expect(lista?.headers()['x-robots-tag']).toBeUndefined()
  await expect(page).toHaveTitle('Lista de compras inteligente — Loja busca')

  const mapa = await (await request.get(`${baseURL}/sitemap.xml`)).text()
  expect(mapa).toContain(`/${publica.slug}</loc>`)
  expect(mapa).toContain(`/${publica.slug}/lista</loc>`)
  expect(mapa).not.toContain(privada.slug)
  expect(mapa).not.toContain('/produto/')
  expect(await (await request.get(`${baseURL}/robots.txt`)).text()).toContain('/sitemap.xml')

  await abrir(page, '/')
  await expect(page).toHaveTitle(
    'Cardápio digital com pedidos pelo WhatsApp — Bora Nerd Catálogo Virtual',
  )
  await expect(page.getByTestId('loja-exemplo').getByRole('link')).toBeVisible()
  const pergunta = page.getByTestId('perguntas').locator('details').first()
  await pergunta.locator('summary').click()
  await expect(pergunta.locator('p')).toBeVisible()
})

test('loja e produto que não existem respondem 404', async ({ request, baseURL }) => {
  const loja = await lojaPronta(request, 'some')
  for (const caminho of [
    '/loja-que-nao-existe',
    '/loja-que-nao-existe/lista',
    '/llms.txt',
    `/${loja.slug}/produto/999999999`,
  ])
    expect((await request.get(`${baseURL}${caminho}`)).status(), caminho).toBe(404)
})
