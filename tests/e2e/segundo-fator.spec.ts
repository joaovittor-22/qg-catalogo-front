import { expect, test } from '@playwright/test'
import {
  abrir,
  chamar,
  CODIGO,
  concluirCodigo,
  entrar,
  idUnico,
  lojaPronta,
  PLATAFORMA_EMAIL,
  PLATAFORMA_SENHA,
  semBack,
  SENHA,
  tokenDe,
} from './support'

/** Segundo fator do admin pela tela: primeiro acesso, código errado, reenvio e o que não escapa. */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('a senha sozinha não abre o painel; o código abre e o endereço não aparece', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'fator')
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(loja.email)
  await page.getByLabel('Senha').fill(SENHA)
  const resposta = page.waitForResponse('**/api/auth/login')
  await page.getByLabel('Senha').press('Enter')
  const corpo = await (await resposta).text()
  expect(corpo).not.toContain('@')
  expect(corpo).not.toContain('token')

  // Só com a senha não há sessão, e o identificador da entrada não fica ao alcance da página.
  await expect(page.getByTestId('etapa-codigo')).toBeVisible()
  await expect(page.locator('main, body').first()).not.toContainText(loja.email)
  const cookies = await page.context().cookies()
  expect(cookies.find((c) => c.name === 'admin_session')).toBeUndefined()
  expect(cookies.find((c) => c.name === 'login_desafio')?.httpOnly).toBe(true)
  expect(await page.evaluate(() => fetch('/api/admin/pedidos').then((r) => r.status))).toBe(401)

  await page.getByTestId('codigo').fill(CODIGO === '000000' ? '000001' : '000000')
  await page.getByTestId('codigo').press('Enter')
  await expect(page.getByTestId('codigo-erro')).toContainText('Código inválido')
  await page.getByTestId('reenviar-codigo').press('Enter')
  await expect(page.getByTestId('codigo-aviso')).toContainText('outro código')
  await concluirCodigo(page)
  await expect(page).toHaveURL(/\/admin/)

  // O mesmo código não serve de novo sem uma entrada nova.
  await page.context().clearCookies()
  const semDesafio = await request.post('/api/auth/codigo', { data: { codigo: CODIGO } })
  expect(semDesafio.status()).toBe(422)
})

test('primeiro acesso: a pessoa informa o e-mail que recebe os códigos', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  // lojaPronta já entra uma vez pela API; a loja daqui é criada sem ninguém ter entrado.
  const slug = `e2e-primeiro-${idUnico()}`
  await chamar(
    request,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: 'Primeiro acesso',
      adminNome: 'Lia',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    await tokenDe(request, PLATAFORMA_EMAIL, PLATAFORMA_SENHA),
  )
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page.getByTestId('etapa-email')).toBeVisible()
  await page.getByTestId('email-codigo').fill('sem-arroba')
  await page.getByTestId('email-codigo').press('Enter')
  await expect(page.getByRole('alert')).toContainText('Informe um e-mail')
  await concluirCodigo(page, `caixa-${slug}@teste.local`)
  await expect(page).toHaveURL(/\/admin/)

  // Da próxima vez o e-mail já está confirmado: vai direto para o código.
  await page.context().clearCookies()
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(`${slug}@teste.local`)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page.getByTestId('etapa-codigo')).toBeVisible()
  await expect(page.getByTestId('etapa-email')).toHaveCount(0)
  await page.getByTestId('voltar-codigo').press('Enter')
  await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible()
  await expect(page.getByLabel('Senha')).toHaveValue('')
  await entrar(page, `${slug}@teste.local`)
})
