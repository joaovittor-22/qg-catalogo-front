import { expect, test } from '@playwright/test'
import { abrir, chamar, entrar, lojaPronta, produto, semBack, tornarPublica } from './support'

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
  await expect(page).toHaveTitle('Arroz Tipo 1 5kg — Pediu Mercado')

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
  await expect(page).toHaveTitle('Cardápio digital com pedidos pelo WhatsApp — Pediu Mercado')
  await expect(page.getByTestId('loja-exemplo').getByRole('link')).toBeVisible()
  const pergunta = page.getByTestId('perguntas').locator('details').first()
  await pergunta.locator('summary').click()
  await expect(pergunta.locator('p')).toBeVisible()
})

test('quem vende só aparece no buscador com a autorização do dono, e pelo nome da loja', async ({
  page,
  request,
  baseURL,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'nobusca')
  const nome = `Pão Quente ${loja.id}`
  const empresa = await chamar<Record<string, unknown>>(
    request,
    'GET',
    '/api/admin/empresa',
    undefined,
    loja.token,
  )
  await chamar(
    request,
    'PUT',
    '/api/admin/empresa',
    {
      ...empresa,
      nomeFantasia: nome,
      rua: 'Rua 1',
      numero: '10',
      bairro: 'Vila Nova',
      cidade: 'Goiânia',
      uf: 'GO',
      cep: '74000-000',
    },
    loja.token,
  )
  const robos = page.locator('meta[name=robots]')
  const dados = async () =>
    JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}')
  const mapa = async () => (await request.get(`${baseURL}/sitemap.xml`)).text()

  // Sem autorização: a página pede para ficar fora e não conta onde a loja fica.
  await page.goto(`/${loja.slug}`)
  await expect(robos).toHaveAttribute('content', 'noindex')
  expect(JSON.stringify(await dados())).not.toContain('Goiânia')
  await expect(page.getByTestId('tipo-e-cidade')).toHaveCount(0)
  expect(await mapa()).not.toContain(loja.slug)

  // O dono escolhe o tipo e liga no painel.
  await entrar(page, loja.email)
  await abrir(page, '/admin/empresa')
  const cartao = page.getByTestId('loja-no-google')
  await cartao.getByTestId('empresa-ramo').selectOption('PADARIA')
  await expect(cartao.getByRole('status')).toContainText('Tipo de comércio salvo')
  const chave = cartao.getByTestId('mostrar-no-google')
  await expect(chave).toHaveAttribute('aria-checked', 'false')
  await chave.press('Space')
  await expect(chave).toHaveAttribute('aria-checked', 'true')
  await expect(cartao.getByRole('status')).toContainText('Google costuma levar')

  // O nome abre o título, é o título principal e está nos dados que o Google lê.
  await page.goto(`/${loja.slug}`)
  await expect(page).toHaveTitle(`${nome} — Padaria em Goiânia/GO (Vila Nova)`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(nome)
  await expect(page.getByTestId('tipo-e-cidade')).toHaveText('Padaria em Goiânia/GO (Vila Nova)')
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /Goiânia/)
  // Sem rodar JavaScript, como o robô lê primeiro: a cidade já está na página.
  const html = await (await request.get(`${baseURL}/${loja.slug}`)).text()
  expect(html).toMatch(/data-testid="tipo-e-cidade"[^>]*>\s*Padaria em Goiânia\/GO \(Vila Nova\)/)
  await expect(robos).toHaveCount(0)
  expect(await dados()).toMatchObject({
    '@type': 'Bakery',
    name: nome,
    address: { addressLocality: 'Goiânia', addressRegion: 'GO' },
  })
  expect(await mapa()).toContain(`/${loja.slug}</loc>`)
  expect(await mapa()).not.toContain(`/${loja.slug}/lista`)
  // Na loja que vende, só o cardápio disputa a busca pelo nome.
  await page.goto(`/${loja.slug}/lista`)
  await expect(robos).toHaveAttribute('content', 'noindex')

  // A página inicial leva à loja pelo nome dela.
  await abrir(page, '/')
  await expect(
    page.getByTestId('lojas-que-vendem').getByRole('link', { name: nome }),
  ).toHaveAttribute('href', `/${loja.slug}`)

  // Mudou de ideia: sai de tudo.
  await abrir(page, '/admin/empresa')
  await chave.press('Space')
  await expect(chave).toHaveAttribute('aria-checked', 'false')
  await expect(cartao.getByRole('status')).toContainText('tirar a loja')
  await page.goto(`/${loja.slug}`)
  await expect(robos).toHaveAttribute('content', 'noindex')
  expect(await mapa()).not.toContain(loja.slug)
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
