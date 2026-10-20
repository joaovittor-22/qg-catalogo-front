import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * O pedido mínimo é definido pela loja na tela Empresa e vale no checkout dela.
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

async function abrir(page: Page, caminho: string) {
  await page.goto(caminho, { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
}

test('lojista define o pedido mínimo na tela Empresa e o checkout respeita', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const id = `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
  const slug = `e2e-minimo-${id}`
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
      nome: `Mínimo ${id}`,
      adminNome: 'Lia',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    plataforma,
  )
  const { token } = await chamar<{ token: string }>(request, 'POST', '/api/auth/login', {
    email: `${slug}@teste.local`,
    senha: SENHA,
  })
  await chamar(
    request,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: `Mínimo ${id}`,
      whatsapp: '62999990000',
      lojaAberta: true,
      aceitaRetirada: true,
      horarios: Array.from({ length: 7 }, (_, i) => ({
        diaSemana: i + 1,
        aberto: true,
        abreAs: '00:00:00',
        fechaAs: '23:59:00',
      })),
      formasPagamento: [{ tipo: 'dinheiro', ativo: true }],
    },
    token,
  )
  const categoria = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Geral', ativo: true },
    token,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/produtos',
    { nome: 'Queijo Minas 500g', categoriaId: categoria.id, preco: 25, ativo: true },
    token,
  )

  // O lojista define R$ 40,00 pela tela.
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).toHaveURL(/\/admin/)
  await abrir(page, '/admin/empresa')
  await page.getByRole('button', { name: 'Editar dados' }).click()
  await page.getByLabel('Pedido mínimo').fill('4000')
  await page.getByRole('button', { name: 'Salvar' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Dados atualizados com sucesso.')).toBeVisible()
  await expect(page.getByLabel('Pedido mínimo')).toHaveValue(/40,00/)

  // Cliente com R$ 25,00 na sacola: o checkout mostra o mínimo da loja e não deixa seguir.
  const cliente = await browser.newPage()
  await abrir(cliente, `/${slug}`)
  const adicionar = cliente
    .locator('button[aria-label^="Adicionar Queijo Minas"] >> visible=true')
    .first()
  await adicionar.dispatchEvent('click')
  await abrir(cliente, `/${slug}/checkout`)
  await expect(cliente.getByRole('alert').filter({ hasText: 'Pedido mínimo' })).toContainText(
    '40,00',
  )
  await expect(cliente.getByRole('button', { name: 'Continuar' })).toBeDisabled()

  // Com R$ 50,00 passa.
  await abrir(cliente, `/${slug}`)
  await adicionar.dispatchEvent('click')
  await abrir(cliente, `/${slug}/checkout`)
  await expect(cliente.getByRole('alert').filter({ hasText: 'Pedido mínimo' })).toHaveCount(0)
  await expect(cliente.getByRole('button', { name: 'Continuar' })).toBeEnabled()
  await cliente.close()
})
