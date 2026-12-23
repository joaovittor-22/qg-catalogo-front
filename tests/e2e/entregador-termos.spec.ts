import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { concluirCodigo, tokenDe } from './support'

/**
 * Termos do app do entregador e remoção dos dados, de ponta a ponta: a loja cadastra, o
 * entregador (falando com a API, como o app) aceita ou exclui, e o painel da loja mostra.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 *
 * As lojas criadas têm slug "e2e-ent-...".
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

const id = Date.now().toString(36)
const SENHA = 'Senha-12345'
const CPF = '52998224725'

type Json = Record<string, unknown>

async function chamar<T = Json>(
  request: APIRequestContext,
  metodo: 'GET' | 'POST',
  caminho: string,
  opcoes: { corpo?: unknown; token?: string; status?: number } = {},
): Promise<T> {
  const resposta = await request.fetch(`${API}${caminho}`, {
    method: metodo,
    data: opcoes.corpo,
    headers: opcoes.token ? { Authorization: `Bearer ${opcoes.token}` } : {},
  })
  expect(resposta.status(), `${metodo} ${caminho}: ${await resposta.text()}`).toBe(
    opcoes.status ?? 200,
  )
  const texto = await resposta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

async function login(request: APIRequestContext, email: string, senha: string) {
  const token = await tokenDe(request, email, senha)
  return token
}

/** Loja nova com um entregador cadastrado por ela (como o painel faria). */
async function lojaComEntregador(request: APIRequestContext, apelido: string, cpf = CPF) {
  const slug = `e2e-ent-${apelido}-${id}`
  const plataforma = await login(request, PLATAFORMA_EMAIL!, PLATAFORMA_SENHA!)
  const loja = await chamar<{ id: number }>(request, 'POST', '/api/plataforma/tenants', {
    token: plataforma,
    status: 201,
    corpo: {
      slug,
      nome: `Loja ${apelido} ${id}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
  })
  const admin = await login(request, `${slug}@teste.local`, SENHA)
  const entregador = await chamar<{ id: number; codigo: string }>(
    request,
    'POST',
    '/api/admin/entregadores',
    {
      token: admin,
      status: 201,
      corpo: {
        nome: `Carlos ${apelido}`,
        cpf,
        telefone: `6299${String(loja.id).padStart(7, '0')}`,
        senha: SENHA,
      },
    },
  )
  const { codigoEmpresa } = await chamar<{ codigoEmpresa: string }>(
    request,
    'GET',
    '/api/admin/entregadores/acesso-app',
    { token: admin },
  )
  return { slug, admin, codigoEmpresa, entregador, email: `${slug}@teste.local` }
}

async function entrarNoApp(
  request: APIRequestContext,
  empresa: string,
  identificador: string,
  termosVersao?: number,
  status = 200,
) {
  return chamar<{ token: string; loja: { nome: string }; codigo?: string; message?: string }>(
    request,
    'POST',
    '/api/entregador/auth/login',
    { corpo: { empresa, identificador, senha: SENHA, termosVersao }, status },
  )
}

async function versaoDosTermos(request: APIRequestContext) {
  return (await chamar<{ versao: number }>(request, 'GET', '/api/legal/entregador')).versao
}

async function entrarNoPainel(page: Page, email: string) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await concluirCodigo(page)
  await expect(page).toHaveURL(/\/admin/)
}

const link = (page: Page, nome: string) => page.locator('a:visible', { hasText: nome }).first()

test('sem marcar o aceite dos termos o login não acontece; marcando, entra e não pede de novo', async ({
  request,
}) => {
  const loja = await lojaComEntregador(request, 'aceite')
  const termos = await chamar<{ versao: number; titulo: string; conteudo: string }>(
    request,
    'GET',
    '/api/legal/entregador',
  )
  expect(termos.titulo).toBe('Termos de Uso do Entregador')
  expect(termos.conteudo).toContain('Sem marcar, você não entra')

  const semAceite = await entrarNoApp(
    request,
    loja.codigoEmpresa,
    loja.entregador.codigo,
    undefined,
    422,
  )
  expect(semAceite).toMatchObject({ codigo: 'TERMOS_PENDENTES' })
  expect(semAceite.message).toContain('Marque que leu e aceita')
  // Versão que não é a em vigor também não entra.
  await entrarNoApp(request, loja.codigoEmpresa, loja.entregador.codigo, termos.versao + 1, 422)

  const sessao = await entrarNoApp(
    request,
    loja.codigoEmpresa,
    loja.entregador.codigo,
    termos.versao,
  )
  await chamar(request, 'GET', '/api/entregador/fila', { token: sessao.token })
  // Depois do primeiro acesso, entra sem marcar.
  expect(
    (await entrarNoApp(request, loja.codigoEmpresa, loja.entregador.codigo)).token,
  ).toBeTruthy()
})

test('excluir a conta remove os dados só da loja logada e o painel mostra', async ({
  page,
  request,
}) => {
  // A mesma pessoa (mesmo CPF) trabalha em duas lojas.
  const a = await lojaComEntregador(request, 'excl-a')
  const b = await lojaComEntregador(request, 'excl-b')
  const sessao = await entrarNoApp(
    request,
    a.codigoEmpresa,
    a.entregador.codigo,
    await versaoDosTermos(request),
  )

  // Senha errada não remove nada.
  await chamar(request, 'POST', '/api/entregador/conta/excluir', {
    token: sessao.token,
    status: 422,
    corpo: { senha: 'senha-errada' },
  })
  const removido = await chamar<{ loja: string }>(
    request,
    'POST',
    '/api/entregador/conta/excluir',
    {
      token: sessao.token,
      corpo: { senha: SENHA },
    },
  )
  expect(removido.loja).toBe(`Loja excl-a ${id}`)

  // O token deixa de valer e o login não entra mais.
  const depois = await request.get(`${API}/api/entregador/fila`, {
    headers: { Authorization: `Bearer ${sessao.token}` },
  })
  expect(depois.status()).toBe(401)
  const recusado = await request.post(`${API}/api/entregador/auth/login`, {
    data: { empresa: a.codigoEmpresa, identificador: a.entregador.codigo, senha: SENHA },
  })
  expect(recusado.status()).toBe(401)

  // A outra loja do mesmo CPF continua como estava.
  const naOutra = await chamar<
    Array<{ nome: string; ativo: boolean; cpf?: string; contaExcluidaEm?: string }>
  >(request, 'GET', '/api/admin/entregadores', { token: b.admin })
  expect(naOutra[0]).toMatchObject({ nome: 'Carlos excl-b', ativo: true, cpf: CPF })
  expect(naOutra[0]?.contaExcluidaEm).toBeUndefined()
  expect(
    (
      await entrarNoApp(
        request,
        b.codigoEmpresa,
        b.entregador.codigo,
        await versaoDosTermos(request),
      )
    ).token,
  ).toBeTruthy()

  // O painel da loja que perdeu os dados: registro anônimo, sem editar nem reativar.
  await entrarNoPainel(page, a.email)
  // Navega pelo roteador do cliente: um endereço direto cai no login antes (SSR sem o cookie) e,
  // no celular, a barra de baixo não tem este item.
  await page.evaluate(() =>
    (window as unknown as { useNuxtApp: () => { $router: { push: (to: string) => void } } })
      .useNuxtApp()
      .$router.push('/admin/entregadores'),
  )
  await expect(page.getByRole('heading', { name: 'Entregadores', level: 1 })).toBeVisible()
  await expect(page.getByTestId('aviso-termos-entregador')).toContainText('só dela')
  await expect(page.getByText('Entregador removido')).toBeVisible()
  await expect(page.getByText('Dados removidos', { exact: true })).toBeVisible()
  await expect(page.getByTestId(`removido-${a.entregador.id}`)).toContainText('cadastre-o de novo')
  await expect(page.getByRole('button', { name: 'Reativar' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0)

  // A loja pode cadastrar a pessoa de novo: o CPF ficou livre.
  await chamar(request, 'POST', '/api/admin/entregadores', {
    token: a.admin,
    status: 201,
    corpo: { nome: 'Carlos de novo', cpf: CPF, senha: SENHA },
  })
})

test('não aceitar os termos não entra e não apaga nada', async ({ request }) => {
  const loja = await lojaComEntregador(request, 'recusa', '11144477735')
  await entrarNoApp(request, loja.codigoEmpresa, loja.entregador.codigo, undefined, 422)

  const lista = await chamar<Array<Json>>(request, 'GET', '/api/admin/entregadores', {
    token: loja.admin,
  })
  expect(lista[0]).toMatchObject({ nome: 'Carlos recusa', ativo: true, cpf: '11144477735' })
  expect(lista[0]?.contaExcluidaEm).toBeUndefined()
})

test('super admin: o texto dos termos do entregador aparece para editar', async ({ page }) => {
  await page.goto('/login?redirect=/plataforma', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(PLATAFORMA_EMAIL!)
  await page.getByLabel('Senha').fill(PLATAFORMA_SENHA!)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await concluirCodigo(page)
  await expect(page.getByRole('heading', { name: 'A plataforma em números' })).toBeVisible()
  await link(page, 'Termos').click()
  await page.getByTestId('aba-entregador').click()
  const editor = page.getByTestId('editor-entregador')
  await expect(editor.getByTestId('versao-em-vigor')).toContainText(/Versão \d+/)
  await expect(editor.getByTestId('entregador-titulo')).toHaveValue('Termos de Uso do Entregador')
  await expect(editor.getByTestId('entregador-texto')).toHaveValue(
    /Só a empresa parceira cadastra você/,
  )
  await expect(editor.getByTestId('pendencias')).toContainText('por preencher')
})
