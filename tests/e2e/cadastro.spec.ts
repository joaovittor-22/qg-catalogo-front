import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * Cadastro do lojista pela interface, contra o back de verdade:
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 *
 * Sem essas variaveis, o teste e pulado. As lojas criadas tem slug "e2e-cad-...".
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

const id = Date.now().toString(36)
const SENHA = 'senha12345'
/** Fixa por execução: o teste do cadastro e o dos duplicados falam do mesmo CNPJ. */
const SEMENTE = Date.now() % 1_000_000
const cnpjDoProjeto = (projeto: string) => cnpjValido(SEMENTE + projeto.length * 7)

/** CNPJ valido e unico por execucao: base de 8 digitos, filial 0001 e os dois digitos verificadores. */
function cnpjValido(semente: number): string {
  let d = String(10_000_000 + (semente % 89_999_999)).padStart(8, '0') + '0001'
  const dv = (base: string, pesos: number[]) => {
    const soma = pesos.reduce((acc, p, i) => acc + Number(base[i]) * p, 0)
    const resto = soma % 11
    return resto < 2 ? 0 : 11 - resto
  }
  d += dv(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  d += dv(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  return d
}

async function abrirCadastro(page: Page) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByTestId('criar-conta').click()
  await expect(page.getByRole('heading', { name: 'Crie a sua loja', level: 1 })).toBeVisible()
  await page.waitForLoadState('networkidle')
}

/** Enter no botao: o clique normal tenta de novo quando o botao some, e o forcado bate na barra do celular. */
async function enviar(page: Page) {
  const botao = page.getByTestId('criar-loja')
  await botao.focus()
  await page.keyboard.press('Enter')
}

async function preencher(page: Page, d: Record<string, string>) {
  await page.getByTestId('cnpj').fill(d.cnpj)
  await page.getByTestId('nome-nome-loja'.replace('nome-nome-', 'nome-')).fill(d.nomeLoja)
  await page.getByTestId('telefone-loja').fill('1133334444')
  // O CEP busca o endereco sozinho; espera terminar para o que foi digitado valer.
  await page.getByTestId('cep').fill('01310100')
  await page.waitForLoadState('networkidle')
  await expect(page.getByText('Buscando o endereço…')).toHaveCount(0)
  await page.getByTestId('rua').fill('Avenida Paulista')
  await page.getByTestId('numero').fill('1000')
  await page.getByTestId('complemento').fill('Sala 2')
  await page.getByTestId('bairro').fill('Bela Vista')
  await page.getByTestId('cidade').fill('São Paulo')
  await page.getByTestId('uf').fill('sp')
  await page.getByTestId('nome-responsavel').fill('Maria da Silva')
  await page.getByTestId('cpf').fill('52998224725')
  await page.getByTestId('celular').fill('11912345678')
  await page.getByTestId('email').fill(d.email)
  await page.getByTestId('senha').fill(SENHA)
  await page.getByTestId('confirmar-senha').fill(SENHA)
  await page.getByTestId('termos').click()
}

async function api<T>(request: APIRequestContext, caminho: string, token: string): Promise<T> {
  const resposta = await request.get(`${API}${caminho}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  expect(resposta.ok(), `${caminho} -> ${resposta.status()}`).toBe(true)
  return (await resposta.json()) as T
}

test('o login leva ao cadastro e o formulário vazio aponta o que falta, sem chamar a API', async ({
  page,
}) => {
  let chamouCadastro = false
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/auth/cadastro')) chamouCadastro = true
  })
  await abrirCadastro(page)
  await expect(page).toHaveURL(/\/cadastro$/)

  await enviar(page)
  await expect(page.getByTestId('cadastro-erro')).toContainText('Confira os campos')
  for (const texto of [
    'CNPJ inválido',
    'Informe o nome da loja.',
    'Informe um telefone com DDD.',
    'Informe o CEP com 8 dígitos.',
    'Informe nome e sobrenome.'.replace('nome e sobrenome', 'o nome completo'),
    'CPF inválido',
    'Informe o e-mail.',
    'Use pelo menos 8 caracteres.',
    'É preciso aceitar os termos para continuar.',
  ])
    await expect(page.getByText(texto, { exact: false }).first()).toBeVisible()
  expect(chamouCadastro).toBe(false)
})

test('corrige os erros um a um e o endereço do cardápio sai do nome da loja', async ({ page }) => {
  await abrirCadastro(page)
  await page.getByTestId('nome-loja').fill('Padaria São João')
  await expect(page.getByTestId('slug')).toHaveValue('padaria-sao-joao')

  // CNPJ errado: o erro aparece ao sair do campo e some quando o número é corrigido.
  await page.getByTestId('cnpj').fill('11222333000180')
  await page.getByTestId('cnpj').blur()
  await expect(page.getByText('CNPJ inválido. Confira os 14 dígitos.')).toBeVisible()
  await page.getByTestId('cnpj').fill('11222333000181')
  await expect(page.getByTestId('cnpj')).toHaveValue('11.222.333/0001-81')
  await expect(page.getByText('CNPJ inválido. Confira os 14 dígitos.')).toHaveCount(0)

  // Endereço reservado pelo site.
  await page.getByTestId('slug').fill('login')
  await page.getByTestId('slug').blur()
  await expect(page.getByTestId('slug-status')).toContainText('reservado')

  await page.getByTestId('senha').fill('12345678')
  await page.getByTestId('confirmar-senha').fill('87654321')
  await page.getByTestId('confirmar-senha').blur()
  await expect(page.getByText('As senhas não são iguais.')).toBeVisible()
})

test('cadastra a loja, abre o painel e deixa o rastro com IP e aparelho', async ({
  page,
  request,
}, testInfo) => {
  const projeto = testInfo.project.name
  const slug = `e2e-cad-${projeto}-${id}`
  const cnpj = cnpjDoProjeto(projeto)
  const email = `${slug}@e2e.local`
  testInfo.annotations.push({ type: 'slug', description: slug })

  await abrirCadastro(page)
  await preencher(page, { cnpj, nomeLoja: `Padaria ${projeto} ${id}`, email })
  await page.getByTestId('slug').fill(slug)
  await expect(page.getByTestId('slug-status')).toContainText('Endereço disponível.')

  // Fuso do horário de funcionamento: Brasília por padrão, sugerido pelo estado até a pessoa
  // escolher; escolhido, não muda mais com o estado.
  const fuso = page.getByTestId('fuso')
  await expect(fuso).toHaveValue('America/Sao_Paulo')
  await page.getByTestId('uf').fill('am')
  await expect(fuso).toHaveValue('America/Manaus')
  await page.getByTestId('uf').fill('sp')
  await expect(fuso).toHaveValue('America/Sao_Paulo')
  await fuso.selectOption('America/Rio_Branco')
  await page.getByTestId('uf').fill('go')
  await expect(fuso).toHaveValue('America/Rio_Branco')
  await page.getByTestId('uf').fill('sp')
  await enviar(page)

  await page.waitForURL(/\/admin/)
  const sessaoLoja = (await (
    await request.post(`${API}/api/auth/login`, { data: { email, senha: SENHA } })
  ).json()) as { token: string }
  const empresa = await api<{ fuso: string }>(request, '/api/admin/empresa', sessaoLoja.token)
  expect(empresa.fuso).toBe('America/Rio_Branco')
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()

  // O rastro: quem, de onde e com que aparelho.
  const login = await request.post(`${API}/api/auth/login`, {
    data: { email: PLATAFORMA_EMAIL, senha: PLATAFORMA_SENHA },
  })
  const { token } = (await login.json()) as { token: string }
  const rastro = await api<
    Array<{
      acao: string
      ip: string | null
      userAgent: string | null
      idioma: string | null
      usuarioId: number | null
      detalhes: Record<string, unknown> | null
    }>
  >(request, '/api/plataforma/footprints?acao=CADASTRO_LOJISTA&tamanho=50', token)
  const meu = rastro.find((f) => f.detalhes?.slug === slug)
  expect(meu, 'footprint do cadastro').toBeTruthy()
  expect(meu?.usuarioId).toBeTruthy()
  expect(meu?.ip).toMatch(/^[0-9a-f:.]{3,45}$/i)
  expect(meu?.userAgent).toMatch(/Mozilla/)
  expect(meu?.idioma).toBeTruthy()
  expect(meu?.detalhes).toMatchObject({ aceitouTermos: true, cnpj })
  expect(JSON.stringify(meu)).not.toContain(SENHA)
})

test('CNPJ, e-mail e endereço que já têm cadastro são recusados com a mensagem da API', async ({
  page,
}, testInfo) => {
  const projeto = testInfo.project.name
  const slugExistente = `e2e-cad-${projeto}-${id}`
  const cnpjExistente = cnpjDoProjeto(projeto)

  // O endereço aparece como em uso antes mesmo de enviar.
  await abrirCadastro(page)
  await page.getByTestId('slug').fill(slugExistente)
  await expect(page.getByTestId('slug-status')).toContainText('já está em uso')

  // Mesmo CNPJ numa loja nova: a API recusa e a tela mostra o motivo.
  await preencher(page, {
    cnpj: cnpjExistente,
    nomeLoja: `Outra ${projeto} ${id}`,
    email: `outra-${slugExistente}@e2e.local`,
  })
  await page.getByTestId('slug').fill(`${slugExistente}-b`)
  await expect(page.getByTestId('slug-status')).toContainText('Endereço disponível.')
  await enviar(page)
  await expect(page.getByTestId('cadastro-erro')).toContainText('CNPJ')
  await expect(page).toHaveURL(/\/cadastro$/)

  // Mesmo e-mail com CNPJ novo.
  await page.getByTestId('cnpj').fill(cnpjValido(SEMENTE + 99_999))
  await page.getByTestId('email').fill(`${slugExistente}@e2e.local`)
  await enviar(page)
  await expect(page.getByTestId('cadastro-erro')).toContainText('e-mail')
})
