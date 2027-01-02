import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { concluirCodigo, tokenDe } from './support'

/**
 * Preço promocional do primeiro mês e cupom de indicação, pela interface, contra o back de
 * verdade com o pagamento simulado (ver billing.spec.ts). Sem as variáveis, o teste é pulado.
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')

const id = Date.now().toString(36)
const SENHA = 'Senha-12345'

function cnpjValido(semente: number): string {
  let d = String(20_000_000 + (semente % 69_999_999)).padStart(8, '0') + '0001'
  const dv = (base: string, pesos: number[]) => {
    const resto = pesos.reduce((acc, p, i) => acc + Number(base[i]) * p, 0) % 11
    return resto < 2 ? 0 : 11 - resto
  }
  d += dv(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  d += dv(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  return d
}

async function criarLoja(api: APIRequestContext, slug: string) {
  const token = await tokenDe(api, PLATAFORMA_EMAIL!, PLATAFORMA_SENHA!)
  const resposta = await api.post(`${API}/api/plataforma/tenants`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      slug,
      nome: `Loja ${slug}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
  })
  expect(resposta.ok(), await resposta.text()).toBe(true)
}

async function abrirPagamentos(page: Page, slug: string) {
  await page.goto('/login?redirect=/admin/pagamentos', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await concluirCodigo(page)
  await page.waitForURL(/\/admin\/pagamentos/)
  await expect(page.getByRole('heading', { name: 'Pagamentos', level: 1 })).toBeVisible()
  await page.waitForLoadState('networkidle')
}

const planoPago = (page: Page) =>
  page.locator('[data-testid^="plano-"]', { hasText: 'Completo' }).first()

async function assinarNoPix(page: Page, total: RegExp) {
  await planoPago(page).getByRole('button', { name: 'Contratar' }).click()
  await expect(page.getByTestId('resumo-total')).toHaveText(total)
  await expect(page.getByTestId('resumo-desconto')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await page.getByTestId('pagador-nome').fill('Maria da Silva')
  await page.getByTestId('pagador-documento').fill('52998224725')
  await page.getByTestId('pagar').focus()
  await page.keyboard.press('Enter')
  await page.getByTestId('simular-pagamento').click()
  await expect(page.getByTestId('pagamento-aprovado')).toBeVisible()
  // O resumo continua com o que foi pago, não com o preço da próxima.
  await expect(page.getByTestId('resumo-total')).toHaveText(total)
}

test('a página inicial mostra o plano único, a promoção e a indicação', async ({ page }, info) => {
  await page.goto('/')
  const planos = page.getByTestId('landing-planos')
  await expect(planos).toContainText('871,50')
  await expect(planos.getByTestId('landing-promocao').first()).toContainText('261,45')
  await expect(planos.getByTestId('landing-promocao').first()).toContainText('50% de desconto')
  if (process.env.E2E_FOTOS)
    await page
      .locator('#planos')
      .screenshot({ path: `${process.env.E2E_FOTOS}/inicial-${info.project.name}.png` })
})

test('cupom: a loja nova ganha um mês grátis e quem indicou guarda o desconto', async ({
  page,
  request,
  browser,
}, testInfo) => {
  const projeto = testInfo.project.name.slice(0, 7).replace(/-$/, '')
  const indicador = `e2e-ind-${projeto}-${id}`
  const nova = `e2e-nov-${projeto}-${id}`
  await criarLoja(request, indicador)
  await abrirPagamentos(page, indicador)

  // Sem cupom, o primeiro mês é o promocional.
  await expect(planoPago(page).getByTestId('plano-oferta')).toContainText('261,45')
  await assinarNoPix(page, /261,45/)
  await page.goto('/admin/pagamentos')
  await expect(page.getByTestId('seu-plano')).toContainText('preço cheio de R$ 871,50')
  await expect(page.getByTestId('indicacao-lojas')).toHaveText('0')
  const link = (await page.getByTestId('indicacao-link').textContent())!.trim()
  const cupom = (await page.getByTestId('indicacao-cupom').textContent())!.trim()
  expect(link).toContain(`/cadastro?cupom=${cupom}`)

  // A loja nova abre o link, em outro navegador.
  const contexto = await browser.newContext()
  const p = await contexto.newPage()
  await p.goto('/cadastro?cupom=NAOVALE2', { waitUntil: 'networkidle' })
  await expect(p.getByTestId('cupom-status')).toContainText('não encontrado')
  await p.goto(`/cadastro?cupom=${cupom}`, { waitUntil: 'networkidle' })
  await expect(p.getByTestId('cupom')).toHaveValue(cupom)
  await expect(p.getByTestId('cupom-status')).toContainText('Cupom válido')
  if (process.env.E2E_FOTOS) {
    await p.getByTestId('cupom').scrollIntoViewIfNeeded()
    await p.screenshot({ path: `${process.env.E2E_FOTOS}/cadastro-${projeto}.png` })
  }
  await p.getByTestId('cnpj').fill(cnpjValido(Date.now() + projeto.length))
  await p.getByTestId('nome-loja').fill('Mercadinho Indicado')
  await p.getByTestId('slug').fill(nova)
  await p.getByTestId('ramo').selectOption('MERCADINHO')
  await p.getByTestId('na-busca-nao').check()
  await p.getByTestId('telefone-loja').fill('1133334444')
  await p.getByTestId('cep').fill('01310100')
  await p.waitForLoadState('networkidle')
  await expect(p.getByText('Buscando o endereço…')).toHaveCount(0)
  await p.getByTestId('rua').fill('Avenida Paulista')
  await p.getByTestId('numero').fill('1000')
  await p.getByTestId('bairro').fill('Bela Vista')
  await p.getByTestId('cidade').fill('São Paulo')
  await p.getByTestId('uf').fill('sp')
  await p.getByTestId('nome-responsavel').fill('Maria da Silva')
  await p.getByTestId('cpf').fill('52998224725')
  await p.getByTestId('celular').fill('11912345678')
  await p.getByTestId('email').fill(`${nova}@teste.local`)
  await p.getByTestId('senha').fill(SENHA)
  await p.getByTestId('confirmar-senha').fill(SENHA)
  await p.getByTestId('termos').click()
  await expect(p.getByTestId('slug-status')).toContainText('disponível')
  await p.getByTestId('criar-loja').focus()
  await p.keyboard.press('Enter')
  await concluirCodigo(p)
  await expect(p).toHaveURL(/\/admin/)
  await p.goto('/admin/pagamentos', { waitUntil: 'networkidle' })
  await expect(p.getByTestId('plano-atual-nome')).toHaveText('Completo')
  await expect(p.getByTestId('mes-gratis')).toContainText('Depois, R$ 871,50 por mês')
  if (process.env.E2E_FOTOS)
    await p.screenshot({
      path: `${process.env.E2E_FOTOS}/mes-gratis-${projeto}.png`,
      fullPage: true,
    })
  await contexto.close()

  // Quem indicou vê o desconto guardado e paga metade na próxima.
  await page.goto('/admin/pagamentos', { waitUntil: 'networkidle' })
  await expect(page.getByTestId('indicacao-lojas')).toHaveText('1')
  await expect(page.getByTestId('indicacao-descontos')).toHaveText('1')
  if (process.env.E2E_FOTOS)
    await page.screenshot({
      path: `${process.env.E2E_FOTOS}/indicador-${projeto}.png`,
      fullPage: true,
    })
  await page.goto(`/admin/pagamentos/assinar?plano=${await planoId(request)}&periodo=mensal`)
  await expect(page.getByTestId('resumo-total')).toHaveText(/435,75/)
  await expect(page.getByTestId('resumo-desconto')).toContainText('Desconto por indicação')
  if (process.env.E2E_FOTOS)
    await page.screenshot({ path: `${process.env.E2E_FOTOS}/assinar-${projeto}.png` })
})

async function planoId(request: APIRequestContext) {
  const planos = (await (await request.get(`${API}/api/planos`)).json()) as {
    id: number
    nome: string
  }[]
  return planos.find((p) => p.nome === 'Completo')!.id
}
