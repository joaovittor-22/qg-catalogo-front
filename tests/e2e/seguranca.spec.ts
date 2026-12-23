import { expect, test, type Page } from '@playwright/test'
import {
  abrir,
  apertar,
  concluirCodigo,
  entrar,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
  SENHA,
} from './support'

/**
 * Proteções que valem para o site todo: endereço de cliente só no aparelho dele, sair encerra a
 * sessão de verdade, o login não leva para outro site e a página só roda script nosso.
 */

const TELEFONE = '62981116666'

async function comecarCheckout(page: Page, slug: string) {
  await abrir(page, `/${slug}`)
  await page
    .locator('button[aria-label^="Adicionar Arroz"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(page, `/${slug}/checkout`)
  await page.getByLabel('Nome').fill('Bia Cliente')
  await page.getByLabel('Telefone').fill(TELEFONE)
  await page.getByLabel('Telefone').press('Tab')
}

test('a página só roda script nosso e não quebra com a política de conteúdo', async ({ page }) => {
  const recusas: string[] = []
  page.on('console', (mensagem) => {
    if (/content security policy|content-security-policy/i.test(mensagem.text()))
      recusas.push(mensagem.text())
  })
  for (const caminho of ['/', '/loja', '/login', '/cadastro', '/termos', '/esqueci-senha']) {
    const resposta = await page.goto(caminho, { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')
    const cabecalhos = resposta?.headers() ?? {}
    const politica = cabecalhos['content-security-policy'] ?? ''
    expect(politica, caminho).toMatch(/script-src 'self' 'nonce-[^']+';/)
    expect(politica, caminho).toContain("frame-ancestors 'none'")
    expect(cabecalhos['strict-transport-security'], caminho).toContain('max-age=')
    expect(cabecalhos['x-powered-by'], caminho).toBeUndefined()
  }
  expect(recusas).toEqual([])

  // Um script que entrasse na página como HTML não roda.
  const rodou = await page.evaluate(async () => {
    const script = document.createElement('script')
    script.textContent = 'window.__invadiu = true'
    document.body.append(script)
    const imagem = document.createElement('div')
    imagem.innerHTML = '<img src="data:," onerror="window.__invadiu = true">'
    document.body.append(imagem)
    await new Promise((resolve) => setTimeout(resolve, 300))
    return Boolean((window as unknown as { __invadiu?: boolean }).__invadiu)
  })
  expect(rodou).toBe(false)
})

test('escrita vinda de outro site é recusada', async ({ request }) => {
  const resposta = await request.post('/api/auth/logout', {
    headers: { Origin: 'https://golpe.example' },
  })
  expect(resposta.status()).toBe(403)
})

test.describe('com o back local', () => {
  test.skip(semBack, 'precisa do back local (E2E_API_URL)')

  test('o endereço volta só no aparelho que fez o pedido', async ({ page, request, browser }) => {
    test.setTimeout(120_000)
    const loja = await lojaPronta(request, 'endereco')
    await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
    await semAbrirJanelas(page)
    await comecarCheckout(page, loja.slug)
    const salvos = page.getByTestId('checkout-enderecos-salvos')
    await expect(salvos).toHaveCount(0)
    await page.getByLabel('CEP').fill('74000000')
    await page.getByLabel('Rua / Avenida').fill('Rua das Flores')
    await page.getByLabel('Número').fill('77')
    await page.getByLabel('Bairro').fill('Centro')
    await page.getByLabel('Cidade').fill('Goiânia')
    await page.getByLabel('UF').fill('GO')
    await page.getByText('Dinheiro', { exact: true }).click()
    const criar = page.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })
    for (let passo = 0; passo < 3 && !(await criar.isVisible()); passo++) {
      await apertar(page.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
      await page.waitForTimeout(400)
    }
    await apertar(criar)
    await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))

    // Aba nova do mesmo aparelho: o rascunho não vem, mas o endereço usado é oferecido.
    const outraAba = await page.context().newPage()
    await comecarCheckout(outraAba, loja.slug)
    const opcao = outraAba.getByRole('button', { name: /Rua das Flores, 77/ })
    await expect(opcao).toBeVisible()
    // A busca do CEP não pode trocar a rua do endereço que a pessoa escolheu.
    await outraAba.route('**/api/cep/**', (rota) =>
      rota.fulfill({
        json: { cep: '74000000', rua: 'Outra Rua', bairro: 'Outro', cidade: 'Goiânia', uf: 'GO' },
      }),
    )
    const consultaCep = outraAba.waitForResponse('**/api/cep/**')
    await apertar(opcao)
    await consultaCep
    await outraAba.waitForTimeout(200)
    await expect(outraAba.getByLabel('Rua / Avenida')).toHaveValue('Rua das Flores')
    await expect(outraAba.getByLabel('Número')).toHaveValue('77')
    await apertar(outraAba.getByRole('button', { name: 'Apagar deste aparelho' }))
    await expect(opcao).toHaveCount(0)

    // Outro aparelho com o mesmo telefone não descobre onde a pessoa mora.
    const estranho = await browser.newContext()
    const paginaEstranha = await estranho.newPage()
    await comecarCheckout(paginaEstranha, loja.slug)
    await expect(paginaEstranha.getByLabel('CEP')).toBeVisible()
    await expect(paginaEstranha.getByText('Rua das Flores')).toHaveCount(0)
    const consulta = await estranho.request.get(
      `/api/storefront/${loja.slug}/customers/${TELEFONE}/addresses`,
    )
    expect(await consulta.text()).not.toContain('Flores')
    await estranho.close()
  })

  test('sair encerra a sessão: a cópia do cookie não abre o painel', async ({ page, request }) => {
    test.setTimeout(90_000)
    const loja = await lojaPronta(request, 'sair')
    await entrar(page, loja.email)
    const sessao = (await page.context().cookies()).find((c) => c.name === 'admin_session')
    expect(sessao?.httpOnly).toBe(true)
    const cabecalho = { Cookie: `admin_session=${sessao?.value}` }
    expect((await request.get('/api/auth/me', { headers: cabecalho })).status()).toBe(200)
    await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST' }))
    expect((await request.get('/api/admin/pedidos', { headers: cabecalho })).status()).toBe(401)
  })

  test('o login não leva para outro site nem repassa caminho disfarçado', async ({
    page,
    request,
  }) => {
    test.setTimeout(90_000)
    const loja = await lojaPronta(request, 'destino')
    await abrir(page, `/login?redirect=${encodeURIComponent('/\\golpe.example')}`)
    await page.getByLabel('E-mail').fill(loja.email)
    await page.getByLabel('Senha').fill(SENHA)
    await page.getByLabel('Senha').press('Enter')
    await concluirCodigo(page)
    await expect(page).toHaveURL(/\/admin$/)
    const status = await page.evaluate(
      async () => (await fetch('/api/admin/%2e%2e%2fplataforma%2ftenants')).status,
    )
    expect(status).toBe(400)
  })
})
