import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'

/**
 * Apoio dos specs de ponta a ponta: chamadas à API para preparar dados, login e envio de
 * formulário pelo teclado. Tudo o que é criado fica numa loja com slug "e2e-..." (a limpeza do
 * scripts/e2e.sh apaga).
 */
export const API = process.env.E2E_API_URL
export const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL ?? ''
export const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA ?? ''
export const SENHA = 'Senha-12345'
export const semBack = !API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA

export async function chamar<T>(
  api: APIRequestContext,
  metodo: 'GET' | 'POST' | 'PUT' | 'PATCH',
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

/** Código fixo do segundo fator (LOGIN_CODIGO_DE_TESTE da API; só existe com e-mail simulado). */
export const CODIGO = process.env.E2E_CODIGO ?? '246810'

/** Entra como admin pela API: senha, e-mail dos códigos (no primeiro acesso) e código. */
export async function tokenDe(
  api: APIRequestContext,
  email: string,
  senha = SENHA,
): Promise<string> {
  const { etapa, desafio } = await chamar<{ etapa: string; desafio: string }>(
    api,
    'POST',
    '/api/auth/login',
    { email, senha },
  )
  if (etapa === 'INFORMAR_EMAIL')
    await chamar(api, 'POST', '/api/auth/codigo/email', { desafio, email })
  const { token } = await chamar<{ token: string }>(api, 'POST', '/api/auth/codigo', {
    desafio,
    codigo: CODIGO,
  })
  return token
}

/** Na tela, depois da senha certa: informa o e-mail (no primeiro acesso) e digita o código. */
export async function concluirCodigo(page: Page, email = 'dono@e2e.local') {
  const etapaEmail = page.getByTestId('etapa-email')
  const etapaCodigo = page.getByTestId('etapa-codigo')
  await expect(etapaEmail.or(etapaCodigo)).toBeVisible()
  if (await etapaEmail.isVisible()) {
    await page.getByTestId('email-codigo').fill(email)
    await page.getByTestId('email-codigo').press('Enter')
    await expect(etapaCodigo).toBeVisible()
  }
  await page.getByTestId('codigo').fill(CODIGO)
  await page.getByTestId('codigo').press('Enter')
}

export interface LojaPronta {
  id: number
  slug: string
  email: string
  token: string
  categoriaId: number
}

/** Identificador curto e único por execução e projeto (mobile, desktop, firefox). */
export function idUnico() {
  return `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
}

/** Loja e2e aberta o dia todo, com WhatsApp, retirada, dinheiro e uma categoria. */
export async function lojaPronta(api: APIRequestContext, apelido: string): Promise<LojaPronta> {
  const slug = `e2e-${apelido}-${idUnico()}`
  const email = `${slug}@teste.local`
  const plataforma = await tokenDe(api, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  const { id } = await chamar<{ id: number }>(
    api,
    'POST',
    '/api/plataforma/tenants',
    { slug, nome: `Loja ${apelido}`, adminNome: 'Lia', adminEmail: email, adminSenha: SENHA },
    plataforma,
  )
  const token = await tokenDe(api, email)
  await chamar(
    api,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: `Loja ${apelido}`,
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
    api,
    'POST',
    '/api/admin/categorias',
    { nome: 'Mercearia', ativo: true },
    token,
  )
  return { id, slug, email, token, categoriaId: categoria.id }
}

/** Loja pública: não vende, só ajuda no pedido a terceiros. Toda loja nasce privada. */
export async function tornarPublica(api: APIRequestContext, loja: LojaPronta) {
  const plataforma = await tokenDe(api, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await chamar(
    api,
    'PATCH',
    `/api/plataforma/tenants/${loja.id}/tipo`,
    { tipo: 'PUBLICA' },
    plataforma,
  )
}

export async function produto(
  api: APIRequestContext,
  loja: LojaPronta,
  nome: string,
  preco: number,
): Promise<number> {
  const criado = await chamar<{ id: number }>(
    api,
    'POST',
    '/api/admin/produtos',
    { nome, categoriaId: loja.categoriaId, preco, ativo: true },
    loja.token,
  )
  return criado.id
}

/** A busca da loja só procura na loja inteira depois do Enter. */
export async function buscar(page: Page, texto: string) {
  const campo = page.getByPlaceholder('O que você procura hoje?')
  await campo.fill(texto)
  await campo.press('Enter')
}

export async function abrir(page: Page, caminho: string) {
  await page.goto(caminho, { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
}

export async function entrar(page: Page, email: string, senha = SENHA) {
  await abrir(page, '/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(senha)
  await page.getByLabel('Senha').press('Enter')
  await concluirCodigo(page)
  await expect(page).not.toHaveURL(/\/login/)
}

/** Envia pelo teclado: no celular a barra de navegação fixa cobre o botão. */
export async function apertar(botao: Locator) {
  // Enquanto a ação anterior salva, o botão fica desligado e ignoraria a tecla.
  await expect(botao).toBeEnabled()
  await botao.focus()
  await botao.press('Enter')
}

/** Troca o window.open por um registro: o WhatsApp não abre de verdade. */
export async function semAbrirJanelas(page: Page) {
  await page.addInitScript(() => {
    const abertas: string[] = []
    Object.assign(window, { __abertas: abertas })
    window.open = ((url?: string | URL) => {
      abertas.push(String(url))
      return null
    }) as typeof window.open
  })
}

export function janelasAbertas(page: Page) {
  return page.evaluate(() => (window as unknown as { __abertas: string[] }).__abertas)
}

/** Salva a conferência no painel e espera a resposta: até lá os outros botões ficam desligados. */
export async function salvarConferencia(painel: Page) {
  const salva = painel.waitForResponse(
    (r) => r.url().endsWith('/conferencia') && r.request().method() === 'POST',
  )
  await apertar(painel.getByRole('button', { name: 'Salvar conferência' }))
  expect((await salva).ok()).toBe(true)
}
