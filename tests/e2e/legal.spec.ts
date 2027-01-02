import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { concluirCodigo, tokenDe } from './support'

/**
 * Termos e política de privacidade pela interface, contra o back de verdade:
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 *
 * Cada execução publica versões novas (que nunca se apagam pela API). Elas levam "E2E" no resumo
 * da mudança para a limpeza do banco local achar: DELETE FROM public.documentos_legais WHERE
 * resumo_da_mudanca LIKE 'E2E%' (depois de apagar as lojas e usuários e2e).
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

const id = Date.now().toString(36)
const SENHA = 'Senha-12345'

type Documento = { versao: number; titulo: string; conteudo: string }

async function tokenDaPlataforma(request: APIRequestContext) {
  return tokenDe(request, PLATAFORMA_EMAIL!, PLATAFORMA_SENHA!)
}

async function atual(request: APIRequestContext, tipo: 'termos' | 'privacidade') {
  const resposta = await request.get(`${API}/api/legal/${tipo}`)
  expect(resposta.ok()).toBe(true)
  return (await resposta.json()) as Documento
}

async function entrarComoPlataforma(page: Page) {
  await page.goto('/login?redirect=/plataforma', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(PLATAFORMA_EMAIL!)
  await page.getByLabel('Senha').fill(PLATAFORMA_SENHA!)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await concluirCodigo(page)
  await page.waitForURL(/\/plataforma/)
  await expect(page.getByRole('heading', { name: 'A plataforma em números' })).toBeVisible()
}

/** O link do menu lateral, ou da barra de baixo no celular: o que estiver visível. */
const link = (page: Page, nome: string) => page.locator('a:visible', { hasText: nome }).first()

test('qualquer pessoa lê os termos e a política, com a versão e a data', async ({ page }) => {
  await page.goto('/termos')
  await expect(page.getByTestId('titulo-legal')).toHaveText('Termos de Uso')
  await expect(page.getByTestId('versao-legal')).toContainText(/Versão \d+ · publicada em/)
  await expect(page.getByTestId('texto-legal')).toContainText('Planos, pagamentos e cancelamento')

  await page.getByRole('link', { name: 'Política de Privacidade' }).click()
  await expect(page.getByTestId('titulo-legal')).toHaveText('Política de Privacidade')
  const texto = page.getByTestId('texto-legal')
  await expect(texto).toContainText('Lei nº 13.709/2018')
  await expect(texto).toContainText('Seus direitos')
  await expect(texto).toContainText('Registros de acesso e de operações: 6 meses')
})

test('o cadastro leva aos dois textos e mostra a versão que será aceita', async ({
  page,
  request,
}) => {
  const termos = await atual(request, 'termos')
  const privacidade = await atual(request, 'privacidade')
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByTestId('criar-conta').click()
  await expect(page.getByTestId('termos-rotulo')).toContainText(`versão ${termos.versao}`)
  await expect(page.getByTestId('termos-rotulo')).toContainText(`versão ${privacidade.versao}`)
  await expect(page.getByTestId('link-termos')).toHaveAttribute('href', '/termos')
  await expect(page.getByTestId('link-privacidade')).toHaveAttribute('href', '/privacidade')
  await expect(page.getByTestId('link-termos')).toHaveAttribute('target', '_blank')
})

test('super admin: edita, pré-visualiza e publica uma versão nova da política', async ({
  page,
  request,
}) => {
  const antes = await atual(request, 'privacidade')
  await entrarComoPlataforma(page)
  await link(page, 'Termos').click()
  await expect(page.getByRole('heading', { name: 'Termos e privacidade', level: 1 })).toBeVisible()

  await page.getByTestId('aba-privacidade').click()
  const editor = page.getByTestId('editor-privacidade')
  await expect(editor.getByTestId('versao-em-vigor')).toContainText(`Versão ${antes.versao}`)

  // Sem alteração, não há o que publicar. Os dados da empresa por preencher aparecem em aviso.
  await expect(editor.getByTestId('privacidade-publicar')).toBeDisabled()
  if (antes.conteudo.includes('[PREENCHER:'))
    await expect(editor.getByTestId('pendencias')).toContainText('por preencher')

  const marca = `## Teste E2E ${id}\n\nTexto publicado pelo teste.`
  await editor.getByTestId('privacidade-texto').fill(`${antes.conteudo}\n\n${marca}`)
  await editor.getByTestId('privacidade-resumo').fill(`E2E ${id}`)
  await editor.getByTestId('privacidade-previa').click()
  await expect(editor.getByRole('heading', { name: `Teste E2E ${id}` })).toBeVisible()

  await expect(editor.getByTestId('privacidade-publicar')).toBeEnabled()
  await expect(editor.getByTestId('privacidade-publicar')).toContainText(
    `Publicar versão ${antes.versao + 1}`,
  )
  // Foco + Enter: no celular a barra de navegação fixa cobre o fim da página e o clique erra.
  await editor.getByTestId('privacidade-publicar').focus()
  await page.keyboard.press('Enter')
  await page.getByTestId('privacidade-confirmar').click()
  await expect(editor.getByTestId('publicado')).toContainText(
    `Versão ${antes.versao + 1} publicada`,
  )
  await expect(editor.getByTestId('versao-em-vigor')).toContainText(`Versão ${antes.versao + 1}`)
  await expect(editor.getByTestId('privacidade-publicar')).toBeDisabled()

  // Histórico: a nova em vigor, a antiga continua legível e inalterada.
  const historico = editor.getByTestId('privacidade-historico')
  await expect(historico).toContainText(`Versão ${antes.versao + 1}`)
  await expect(historico).toContainText(`E2E ${id}`)
  await editor.getByTestId(`privacidade-ver-${antes.versao}`).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('versao-aberta')).toContainText(`versão ${antes.versao}`)

  // Quem abre a página pública já lê a versão nova.
  const depois = await atual(request, 'privacidade')
  expect(depois.versao).toBe(antes.versao + 1)
  expect(depois.conteudo).toContain(`Teste E2E ${id}`)
  const velha = await request.get(
    `${API}/api/plataforma/documentos-legais/privacidade/versoes/${antes.versao}`,
    {
      headers: { Authorization: `Bearer ${await tokenDaPlataforma(request)}` },
    },
  )
  expect(((await velha.json()) as Documento).conteudo).toBe(antes.conteudo)
})

test('texto igual ao em vigor não publica; sem login não edita', async ({ request }) => {
  const token = await tokenDaPlataforma(request)
  const doc = await atual(request, 'termos')
  const igual = await request.post(`${API}/api/plataforma/documentos-legais/termos`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { titulo: doc.titulo, conteudo: doc.conteudo },
  })
  expect(igual.status()).toBe(422)

  const semLogin = await request.post(`${API}/api/plataforma/documentos-legais/termos`, {
    data: { titulo: 'x', conteudo: 'y' },
  })
  expect(semLogin.status()).toBe(401)
})

test('se os termos mudam enquanto a pessoa preenche, ela precisa ler e aceitar de novo', async ({
  page,
  request,
}, testInfo) => {
  const projeto = testInfo.project.name
  const slug = `e2e-leg-${projeto}-${id}`
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByTestId('criar-conta').click()
  await page.waitForLoadState('networkidle')

  const cnpj = (() => {
    let d =
      String(10_000_000 + ((Date.now() + projeto.length * 13) % 89_999_999)).padStart(8, '0') +
      '0001'
    const dv = (b: string, p: number[]) => {
      const r = p.reduce((a, x, i) => a + Number(b[i]) * x, 0) % 11
      return r < 2 ? 0 : 11 - r
    }
    d += dv(d, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
    d += dv(d, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
    return d
  })()
  await page.getByTestId('cnpj').fill(cnpj)
  await page.getByTestId('nome-loja').fill(`Legal ${projeto} ${id}`)
  await page.getByTestId('slug').fill(slug)
  await page.getByTestId('ramo').selectOption('OUTRO')
  await page.getByTestId('na-busca-nao').check()
  await page.getByTestId('telefone-loja').fill('1133334444')
  await page.getByTestId('cep').fill('01310100')
  await page.waitForLoadState('networkidle')
  await expect(page.getByText('Buscando o endereço…')).toHaveCount(0)
  await page.getByTestId('rua').fill('Avenida Paulista')
  await page.getByTestId('numero').fill('1000')
  await page.getByTestId('bairro').fill('Bela Vista')
  await page.getByTestId('cidade').fill('São Paulo')
  await page.getByTestId('uf').fill('SP')
  await page.getByTestId('nome-responsavel').fill('Maria da Silva')
  await page.getByTestId('cpf').fill('52998224725')
  await page.getByTestId('celular').fill('11912345678')
  await page.getByTestId('email').fill(`${slug}@e2e.local`)
  await page.getByTestId('senha').fill(SENHA)
  await page.getByTestId('confirmar-senha').fill(SENHA)
  await page.getByTestId('termos').click()
  await expect(page.getByTestId('termos')).toHaveAttribute('aria-checked', 'true')
  const lidas = await atual(request, 'termos')

  // Enquanto a pessoa preenchia, o super admin publicou uma versão nova dos termos.
  const token = await tokenDaPlataforma(request)
  const publicou = await request.post(`${API}/api/plataforma/documentos-legais/termos`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      titulo: lidas.titulo,
      conteudo: `${lidas.conteudo}\n\n## Aviso E2E ${id}-${projeto}`,
      resumoDaMudanca: `E2E ${id} ${projeto}`,
    },
  })
  expect(publicou.status()).toBe(201)

  await page.getByTestId('criar-loja').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('cadastro-erro')).toContainText('atualizados')
  await expect(page).toHaveURL(/\/cadastro$/)
  // A tela já mostra a versão nova e pede o aceite de novo.
  await expect(page.getByTestId('termos-rotulo')).toContainText(`versão ${lidas.versao + 1}`)
  await expect(page.getByTestId('termos')).toHaveAttribute('aria-checked', 'false')

  await page.getByTestId('termos').click()
  await page.getByTestId('criar-loja').focus()
  await page.keyboard.press('Enter')
  await concluirCodigo(page)
  await page.waitForURL(/\/admin/)

  // O aceite ficou gravado com a versão nova, no rastro.
  const rastro = await request.get(
    `${API}/api/plataforma/footprints?acao=CADASTRO_LOJISTA&tamanho=50`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  const meu = ((await rastro.json()) as Array<{ detalhes: Record<string, unknown> | null }>).find(
    (f) => f.detalhes?.slug === slug,
  )
  expect(meu?.detalhes).toMatchObject({ termosVersao: lidas.versao + 1, aceitouTermos: true })
})
