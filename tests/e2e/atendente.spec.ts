import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * Painel do atendente contra o back de verdade: o admin cadastra pela tela, o atendente entra
 * com o código da empresa (como o entregador) e vê o painel, menos o plano e os atendentes.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')

const SENHA = 'senha12345'

async function chamar<T>(
  api: APIRequestContext,
  metodo: 'GET' | 'POST' | 'PUT',
  caminho: string,
  corpo?: unknown,
  token?: string,
): Promise<T> {
  const resposta = await api.fetch(`${API}${caminho}`, {
    method: metodo,
    data: corpo,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  expect(resposta.ok(), `${metodo} ${caminho} -> ${resposta.status()}`).toBe(true)
  const texto = await resposta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

async function formulario(page: Page, campos: Record<string, string>) {
  for (const [rotulo, valor] of Object.entries(campos))
    await page.getByLabel(rotulo, { exact: false }).fill(valor)
}

test('admin cadastra o atendente, que entra pela empresa e não vê plano nem atendentes', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const id = `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
  const slug = `e2e-atend-${id}`
  const { token: plataforma } = await chamar<{ token: string }>(
    request,
    'POST',
    '/api/auth/login',
    {
      email: PLATAFORMA_EMAIL,
      senha: PLATAFORMA_SENHA,
    },
  )
  await chamar(
    request,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: `Atendimento ${id}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    plataforma,
  )

  // O admin entra, abre Atendentes e cadastra.
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).toHaveURL(/\/admin/)
  await page.goto('/admin/atendentes')
  await page.waitForLoadState('networkidle')
  const codigo = (await page.getByTestId('codigo-empresa').innerText()).trim()
  expect(codigo).toMatch(/^\d+$/)
  await formulario(page, { Nome: 'Bruna Caixa', Usuário: 'bruna', 'Senha inicial': SENHA })
  await page.getByLabel('Senha inicial').press('Enter')
  await expect(page.getByRole('status').filter({ hasText: 'Bruna Caixa cadastrado' })).toBeVisible()
  await expect(page.getByTestId('atendente-bruna')).toBeVisible()

  // Sai e entra como atendente: empresa + usuário + senha.
  await page.context().clearCookies()
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByTestId('perfil-atendente').click()
  await page.getByLabel('Código da empresa').fill(codigo)
  await page.getByLabel('Usuário').fill('bruna')
  await page.getByLabel('Senha').fill('senha-errada')
  await page.getByLabel('Senha').press('Enter')
  await expect(
    page.getByRole('alert').filter({ hasText: 'Empresa, usuário ou senha' }),
  ).toBeVisible()
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).toHaveURL(/\/admin/)
  await expect(page.getByText('Painel do atendente').first()).toBeAttached()

  // Vê o painel, menos o plano e os atendentes (nem pelo endereço).
  await page.goto('/admin/pedidos')
  await page.waitForLoadState('networkidle')
  await expect(page.getByText('Confirmar pedido')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pagamentos' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Atendentes' })).toHaveCount(0)
  await page.goto('/admin/pagamentos')
  await expect(page).toHaveURL(/\/admin\/pedidos/)
  await page.goto('/admin/atendentes')
  await expect(page).toHaveURL(/\/admin\/pedidos/)
})
