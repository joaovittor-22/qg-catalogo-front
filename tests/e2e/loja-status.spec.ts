import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * O super admin desativa e reativa a loja pela tela. Desativada, o cardápio público fica
 * indisponível; o lojista continua entrando no painel e vê o aviso.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL ?? ''
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA ?? ''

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

async function entrar(page: Page, email: string, senha: string) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(senha)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).not.toHaveURL(/\/login/)
}

async function abrir(page: Page, caminho: string) {
  await page.goto(caminho, { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
}

test('super admin desativa a loja: cardápio fora do ar, painel continua; reativa e volta', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const id = `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
  const slug = `e2e-status-${id}`
  const nome = `Loja Status ${id}`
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
    { slug, nome, adminNome: 'Lia', adminEmail: `${slug}@teste.local`, adminSenha: SENHA },
    plataforma,
  )

  // Cliente abre o cardápio normalmente.
  const cliente = await browser.newPage()
  await abrir(cliente, `/${slug}`)
  await expect(cliente.getByText(nome).first()).toBeVisible()

  // Super admin desativa pela lista de lojas.
  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma/tenants')
  const cartao = page.getByTestId(`loja-${slug}`)
  await expect(cartao).toContainText('Ativa')
  await cartao.getByRole('button', { name: 'Desativar' }).click()
  await expect(page.getByRole('dialog')).toContainText('sai do ar para os clientes')
  await page.getByTestId('confirmar-status-loja').click()
  await expect(page.getByText(`${nome} desativada`)).toBeVisible()
  await expect(cartao).toContainText('Inativa')

  // O cardápio diz que a loja está indisponível (não "não encontrada").
  await abrir(cliente, `/${slug}`)
  await expect(cliente.getByTestId('loja-indisponivel')).toContainText(
    'Esta loja está indisponível no momento',
  )

  // O lojista continua entrando e vê o aviso.
  const lojista = await browser.newPage()
  await entrar(lojista, `${slug}@teste.local`, SENHA)
  await abrir(lojista, '/admin/pedidos')
  await expect(lojista.getByTestId('aviso-loja-desativada')).toContainText(
    'Loja desativada pela plataforma',
  )

  // Reativa: o cardápio volta e o aviso some.
  await cartao.getByRole('button', { name: 'Ativar' }).click()
  await page.getByTestId('confirmar-status-loja').click()
  await expect(cartao).toContainText('Ativa')
  await abrir(cliente, `/${slug}`)
  await expect(cliente.getByText(nome).first()).toBeVisible()
  await abrir(lojista, '/admin/pedidos')
  await expect(lojista.getByTestId('aviso-loja-desativada')).toHaveCount(0)

  await cliente.close()
  await lojista.close()
})
