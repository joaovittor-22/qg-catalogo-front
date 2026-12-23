import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { concluirCodigo, tokenDe } from './support'

/**
 * O que entrou para o lançamento: F5 no painel, limite de tentativas no login, recuperação de
 * senha, aviso de privacidade e e-mail no checkout, avisos ao cliente e a página inicial.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 *
 * Todos os testes entram pelo mesmo IP: suba o back local com LOGIN_LIMITE_POR_IP alto (ex.: 1000)
 * e APP_CADASTRO_LIMITE_POR_IP alto, senão o limite por origem bloqueia as rodadas seguintes.
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

const id = Date.now().toString(36)
const SENHA = 'Senha-12345'

async function chamar<T = Record<string, unknown>>(
  request: APIRequestContext,
  metodo: 'GET' | 'POST' | 'PATCH' | 'PUT',
  caminho: string,
  corpo?: unknown,
  token?: string,
): Promise<T> {
  const r = await request.fetch(`${API}${caminho}`, {
    method: metodo,
    data: corpo,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  expect(r.ok(), `${metodo} ${caminho} -> ${r.status()} ${await r.text()}`).toBe(true)
  const t = await r.text()
  return (t ? JSON.parse(t) : undefined) as T
}

/** Loja nova, aberta, com um produto; devolve o e-mail do admin e o slug. */
async function lojaComProduto(request: APIRequestContext, apelido: string) {
  const token = await tokenDe(request, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  const slug = `e2e-lan-${apelido}-${id}`
  await chamar(
    request,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: `Loja ${apelido} ${id}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    token,
  )
  const admin = { token: await tokenDe(request, `${slug}@teste.local`, SENHA) }.token
  return { slug, email: `${slug}@teste.local`, admin }
}

async function enviarSenha(page: Page, email: string, senha = SENHA) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

async function entrar(page: Page, email: string, senha = SENHA) {
  await enviarSenha(page, email, senha)
  await concluirCodigo(page)
}

test('F5 e link direto no painel mantêm a página (não voltam para o login)', async ({
  page,
  request,
}) => {
  const loja = await lojaComProduto(request, 'f5')
  await entrar(page, loja.email)
  await expect(page).toHaveURL(/\/admin/)

  await page.goto('/admin/pedidos', { waitUntil: 'networkidle' })
  await expect(page).toHaveURL(/\/admin\/pedidos$/)
  await expect(page.getByRole('heading', { name: 'Pedidos', level: 1 })).toBeVisible()

  await page.reload({ waitUntil: 'networkidle' })
  await expect(page).toHaveURL(/\/admin\/pedidos$/)
  await expect(page.getByRole('heading', { name: 'Pedidos', level: 1 })).toBeVisible()

  // Sem sessão o link direto continua indo para o login, guardando para onde voltar.
  await page.context().clearCookies()
  await page.goto('/admin/empresa', { waitUntil: 'networkidle' })
  await expect(page).toHaveURL(/\/login\?redirect=\/admin\/empresa/)
})

test('login do painel: depois de 5 senhas erradas, quem errou espera; o dono entra de outra rede', async ({
  page,
  request,
}) => {
  const loja = await lojaComProduto(request, 'bloqueio')
  for (let i = 0; i < 5; i++) {
    await enviarSenha(page, loja.email, 'senha-errada')
    await expect(page.locator('form p[role=alert]')).toContainText('Confira suas credenciais')
  }
  await enviarSenha(page, loja.email)
  await expect(page.locator('form p[role=alert]')).toContainText('Muitas tentativas de entrada')
  await expect(page).toHaveURL(/\/login/)
  const outraRede = await request.post(`${API}/api/auth/login`, {
    headers: { 'X-Cliente-Ip': '203.0.113.77' },
    data: { email: loja.email, senha: SENHA },
  })
  expect(outraRede.status()).toBe(200)
})

test('esqueci a senha: pede o link sem revelar se o e-mail existe; link inválido avisa', async ({
  page,
}) => {
  await page.goto('/login', { waitUntil: 'networkidle' })
  await page.getByTestId('esqueci-senha').click()
  await expect(page.getByRole('heading', { name: 'Esqueci minha senha' })).toBeVisible()
  await page.waitForLoadState('networkidle')

  await page.getByTestId('esqueci-email').fill('ninguem-' + id + '@teste.local')
  await page.getByTestId('esqueci-enviar').click()
  await expect(page.getByTestId('esqueci-enviado')).toContainText('Se houver uma conta com')

  await page.goto('/redefinir-senha?token=invalido-' + id, { waitUntil: 'networkidle' })
  await expect(page.getByTestId('redefinir-invalido')).toBeVisible()
  await page.getByRole('link', { name: 'Pedir um novo link' }).click()
  await expect(page).toHaveURL(/\/esqueci-senha/)
})

test('checkout: e-mail opcional e aviso de privacidade com link para quem compra', async ({
  page,
  request,
}) => {
  const loja = await lojaComProduto(request, 'checkout')
  await chamar(
    request,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: `Loja checkout ${id}`,
      whatsapp: '62999990000',
      lojaAberta: true,
      horarios: Array.from({ length: 7 }, (_, i) => ({ diaSemana: i + 1, aberto: true })),
      formasPagamento: [{ tipo: 'pix', ativo: true }],
    },
    loja.admin,
  )
  const categoria = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Mercearia', ativo: true },
    loja.admin,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/produtos',
    { nome: 'Arroz 5kg', categoriaId: categoria.id, preco: 25, ativo: true },
    loja.admin,
  )

  await page.goto(`/${loja.slug}`, { waitUntil: 'networkidle' })
  await page
    .locator('button[aria-label^="Adicionar Arroz 5kg"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await page.goto(`/${loja.slug}/checkout`, { waitUntil: 'networkidle' })

  const email = page.getByTestId('checkout-email')
  await expect(email).toBeVisible()
  await expect(page.getByText('Para receber o acompanhamento do pedido por e-mail.')).toBeVisible()
  await email.fill('maria@')
  await page.getByLabel('Nome').fill('Maria Souza')
  await page.getByLabel('Telefone').fill('62981112222')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Pix', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Informe um e-mail válido.')).toBeVisible()
  await email.fill('maria@cliente.test')
  await page.getByRole('button', { name: 'Continuar' }).focus()
  await page.keyboard.press('Enter')
  // Passo 2 (o que fazer se faltar) e passo 3 (revisão), onde fica o aviso.
  const revisar = page.getByRole('button', { name: 'Revisar pedido' })
  await expect(revisar).toBeVisible()
  await revisar.focus()
  await page.keyboard.press('Enter')
  const aviso = page.getByTestId('aviso-privacidade')
  await expect(aviso).toContainText(`usados por Loja checkout ${id}`)
  await expect(aviso.getByRole('link', { name: 'política de privacidade' })).toHaveAttribute(
    'href',
    '/privacidade-clientes',
  )

  await page.goto('/privacidade-clientes', { waitUntil: 'networkidle' })
  await expect(page.getByTestId('titulo-legal')).toHaveText('Privacidade para quem compra')
  await expect(page.getByTestId('texto-legal')).toContainText('A loja em que você compra')
})

test('avisos ao cliente: a loja escolhe os canais e vê o que foi enviado no pedido', async ({
  page,
  request,
}) => {
  const loja = await lojaComProduto(request, 'avisos')
  await entrar(page, loja.email)
  await expect(page).toHaveURL(/\/admin/)
  await page.goto('/admin/empresa', { waitUntil: 'networkidle' })
  const card = page.getByTestId('avisos-ao-cliente')
  await expect(card).toContainText('Avisos ao cliente')
  const email = card.getByTestId('aviso-email')
  await expect(email).toHaveAttribute('aria-checked', 'true')
  await email.click()
  await expect(card).toContainText('Preferência salva.')
  await expect(email).toHaveAttribute('aria-checked', 'false')
  const salvo = await chamar<{ email: boolean }>(
    request,
    'GET',
    '/api/admin/notificacoes',
    undefined,
    loja.admin,
  )
  expect(salvo.email).toBe(false)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.getByTestId('aviso-email')).toHaveAttribute('aria-checked', 'false')
})

test('página inicial: proposta, planos com preço e caminho para o cadastro', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Venda pelo WhatsApp')
  const planos = page.getByTestId('landing-planos')
  await expect(planos).toContainText('Grátis')
  await expect(planos).toContainText('25 pedidos por mês')
  await page.getByTestId('cta-cadastro').click()
  await expect(page).toHaveURL(/\/cadastro$/)
})

test('super admin: o aviso de privacidade de quem compra também é editável', async ({ page }) => {
  await entrar(page, PLATAFORMA_EMAIL!, PLATAFORMA_SENHA!)
  await expect(page).toHaveURL(/\/(admin|plataforma)/)
  await page.goto('/plataforma/documentos-legais', { waitUntil: 'networkidle' })
  await page.getByTestId('aba-privacidade-clientes').click()
  const editor = page.getByTestId('editor-privacidade-clientes')
  await expect(editor.getByTestId('privacidade-clientes-titulo')).toHaveValue(
    'Privacidade para quem compra',
  )
})
