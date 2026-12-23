import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import { concluirCodigo, salvarConferencia } from './support'

/**
 * Jornada completa pelas telas, contra o back de verdade:
 *
 *   super admin cria a loja → lojista configura a empresa, cadastra categoria e produto, importa
 *   do catálogo global, cadastra entregador e atendente → cliente faz o pedido (o WhatsApp não
 *   abre: o teste só guarda o número) → atendente confirma pelo número, confere e separa →
 *   entregador (pelas rotas do app) leva → lojista e cliente acompanham → entregue.
 *
 * O catálogo global só é lido. Tudo o que o teste cria fica na loja "e2e-jornada-..."; apague com
 * `scripts/e2e.sh` (roda os testes e limpa) ou `scripts/e2e.sh --so-limpar`.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL ?? ''
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA ?? ''

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')

const SENHA = 'Senha-12345'
const PRODUTO = 'Pão de Queijo 500g'
const CATEGORIA = 'Padaria'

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

/** Contexto extra (outro perfil) com as opções do projeto e, se pedido, gravando vídeo. */
function opcoesDoContexto() {
  const info = test.info()
  return {
    ...info.project.use,
    ...(process.env.E2E_GRAVAR ? { recordVideo: { dir: info.outputPath('videos') } } : {}),
  }
}

/** Envia o formulário pelo teclado: no celular a barra de navegação fixa cobre o botão. */
async function apertar(botao: Locator) {
  await expect(botao).toBeEnabled()
  await botao.focus()
  await botao.press('Enter')
}

async function entrarComoLojista(page: Page, email: string, senha: string) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(senha)
  await page.getByLabel('Senha').press('Enter')
  await concluirCodigo(page)
}

async function abrir(page: Page, caminho: string) {
  await page.goto(caminho, { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
}

test('jornada completa: super admin, lojista, atendente, cliente e entregador', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(180_000)
  const id = `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
  const slug = `e2e-jornada-${id}`
  const nomeDaLoja = `Padaria Jornada ${id}`
  const emailLojista = `${slug}@teste.local`
  const entregador = { nome: 'Carlos Jornada', usuario: `carlos${id}`, senha: 'Segredo-123' }
  const atendente = { nome: 'Bia Jornada', usuario: 'bia' }

  await test.step('super admin cria a loja', async () => {
    await entrarComoLojista(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
    await expect(page).not.toHaveURL(/\/login/)
    await abrir(page, '/plataforma')
    await expect(page.getByRole('heading', { name: 'Administração da plataforma' })).toBeVisible()
    await abrir(page, '/plataforma/tenants/novo')
    await page.getByLabel('Nome da loja').fill(nomeDaLoja)
    await page.getByLabel('Slug').fill(slug)
    await page.getByLabel('Nome do administrador').fill('Lia Lojista')
    await page.getByLabel('E-mail').fill(emailLojista)
    await page.getByLabel('Senha inicial').fill(SENHA)
    await apertar(page.getByRole('button', { name: 'Cadastrar loja' }))
    await expect(page).toHaveURL(/\/plataforma\/tenants$/)
    await expect(page.getByText(nomeDaLoja)).toBeVisible()
    // O catálogo global só é consultado: a loja vai importar dele.
    await abrir(page, '/plataforma/catalogo/produtos')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.context().clearCookies()
  })

  await test.step('lojista configura a empresa: WhatsApp e aberta o dia todo, todos os dias', async () => {
    await entrarComoLojista(page, emailLojista, SENHA)
    await expect(page).toHaveURL(/\/admin/)
    await abrir(page, '/admin/empresa')
    await apertar(page.getByRole('button', { name: 'Editar dados' }))
    await page.getByLabel('WhatsApp', { exact: true }).fill('62999990000')
    const dias = page.getByRole('checkbox', { name: 'Aberto' })
    for (let i = 0; i < (await dias.count()); i++) await dias.nth(i).check()
    const aberturas = page.locator('input[aria-label^="Abertura de"]')
    const fechamentos = page.locator('input[aria-label^="Fechamento de"]')
    for (let i = 0; i < (await aberturas.count()); i++) {
      await aberturas.nth(i).fill('00:00')
      await fechamentos.nth(i).fill('23:59')
    }
    await apertar(page.getByRole('button', { name: 'Salvar' }))
    await expect(page.getByRole('button', { name: 'Editar dados' })).toBeVisible()
    const abrirLoja = page.getByRole('button', { name: 'Abrir', exact: true })
    if (await abrirLoja.isVisible()) await apertar(abrirLoja)
    await expect(page.getByRole('button', { name: 'Pausar', exact: true })).toBeVisible()
  })

  await test.step('lojista cadastra categoria e produto', async () => {
    await abrir(page, '/admin/categorias')
    await page.getByLabel('Nome').fill(CATEGORIA)
    await apertar(page.getByRole('button', { name: 'Criar' }))
    await expect(page.getByRole('button', { name: `Editar ${CATEGORIA}` })).toBeVisible()

    await abrir(page, '/admin/produtos/novo')
    await page.getByLabel('Nome *').fill(PRODUTO)
    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: CATEGORIA }).click()
    await page.getByLabel('Preço *').fill('2490')
    await apertar(page.getByRole('button', { name: 'Salvar produto' }))
    await expect(page).toHaveURL(/\/admin\/produtos(\/\d+)?$/)
    await abrir(page, '/admin/produtos')
    await expect(page.getByText(PRODUTO).first()).toBeVisible()
  })

  await test.step('lojista importa um produto do catálogo global', async () => {
    await abrir(page, '/admin/importar/produtos')
    const disponivel = page.locator('input[type="checkbox"]:not([disabled])').first()
    await expect(
      disponivel,
      'o catálogo global está vazio: popule com back/downloads/popular_catalogo.py',
    ).toBeVisible()
    await disponivel.check()
    await apertar(page.getByRole('button', { name: 'Importar 1 produto' }))
    await expect(page.getByText(/1 importados/)).toBeVisible()
    await expect(page.getByText('Já está na loja').first()).toBeVisible()
  })

  let codigoEmpresa = ''
  await test.step('lojista cadastra entregador e atendente', async () => {
    await abrir(page, '/admin/entregadores')
    await page.getByLabel('Nome').fill(entregador.nome)
    await page.getByLabel('Usuário').fill(entregador.usuario)
    await page.getByLabel('Senha inicial').fill(entregador.senha)
    await apertar(page.getByRole('button', { name: 'Cadastrar' }))
    await expect(page.getByText(`${entregador.nome} cadastrado`)).toBeVisible()

    await abrir(page, '/admin/atendentes')
    codigoEmpresa = (await page.getByTestId('codigo-empresa').innerText()).trim()
    await page.getByLabel('Nome').fill(atendente.nome)
    await page.getByLabel('Usuário').fill(atendente.usuario)
    await page.getByLabel('Senha inicial').fill(SENHA)
    await apertar(page.getByRole('button', { name: 'Cadastrar' }))
    await expect(page.getByTestId(`atendente-${atendente.usuario}`)).toBeVisible()
  })

  // ---------------- Cliente ----------------
  const cliente = await browser.newContext(opcoesDoContexto())
  const loja = await cliente.newPage()
  // O WhatsApp não abre de verdade: o teste só guarda o link que seria aberto.
  await loja.addInitScript(() => {
    const aberturas: string[] = []
    Object.assign(window, { __aberturas: aberturas })
    window.open = ((url?: string | URL) => {
      aberturas.push(String(url))
      return null
    }) as typeof window.open
  })
  let numero = ''
  let linkDoPedido = ''

  await test.step('cliente faz o pedido pelo cardápio', async () => {
    await abrir(loja, `/${slug}`)
    await loja.getByPlaceholder('O que você procura hoje?').fill('Pão de Queijo')
    await loja
      .locator(`button[aria-label^="Adicionar ${PRODUTO}"] >> visible=true`)
      .first()
      .dispatchEvent('click')
    await abrir(loja, `/${slug}/checkout`)
    await loja.getByLabel('Nome').fill('Juliana Cliente')
    await loja.getByLabel('Telefone').fill('62981112222')
    await loja.getByLabel('Rua / Avenida').fill('Rua 1135')
    await loja.getByLabel('Número').fill('210')
    await loja.getByLabel('Bairro').fill('Setor Marista')
    await loja.getByLabel('Cidade').fill('Goiânia')
    await loja.getByLabel('UF').fill('GO')
    await loja.getByText('Dinheiro', { exact: true }).click()
    for (let passo = 0; passo < 3; passo++) {
      const criar = loja.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })
      if (await criar.isVisible()) break
      await apertar(loja.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
      await loja.waitForTimeout(500)
    }
    // A loja vende: não pede número, a lista vai para o WhatsApp cadastrado por ela.
    await expect(loja.getByTestId('checkout-loja-recebe')).toBeVisible()
    await expect(loja.getByLabel('WhatsApp da loja')).toHaveCount(0)
    await apertar(loja.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
    await expect(loja).toHaveURL(new RegExp(`/${slug}/pedido/[A-Z0-9]{6}`))
    numero = new URL(loja.url()).pathname.split('/').pop() ?? ''
    linkDoPedido = loja.url()
    const aberturas = await loja.evaluate(
      () => (window as unknown as { __aberturas: string[] }).__aberturas,
    )
    expect(aberturas.join(' ')).toContain(numero)
    expect(aberturas.join(' ')).toContain('https://wa.me/5562999990000?text=')
    await expect(loja.getByText('Aguardando a loja confirmar').first()).toBeVisible()
  })

  // ---------------- Atendente ----------------
  const balcao = await browser.newContext(opcoesDoContexto())
  const painel = await balcao.newPage()
  let pedidoId = 0

  await test.step('atendente entra pela empresa e não vê o pedido antes de confirmar', async () => {
    await abrir(painel, '/login')
    await painel.getByTestId('perfil-atendente').click()
    await painel.getByLabel('Código da empresa').fill(codigoEmpresa)
    await painel.getByLabel('Usuário').fill(atendente.usuario)
    await painel.getByLabel('Senha').fill(SENHA)
    await painel.getByLabel('Senha').press('Enter')
    await expect(painel).toHaveURL(/\/admin/)
    await abrir(painel, '/admin/pedidos')
    await expect(painel.getByText(`Pedido #${numero}`)).toHaveCount(0)
    await expect(painel.getByRole('link', { name: 'Pagamentos' })).toHaveCount(0)
  })

  await test.step('atendente confirma pelo número, confere e inicia a separação', async () => {
    await painel.getByLabel('Número do pedido').fill(numero)
    await painel.getByLabel('Número do pedido').press('Enter')
    await expect(painel.getByText(`#${numero} · Juliana Cliente`)).toBeVisible()
    await apertar(painel.getByRole('button', { name: 'Confirmar recebimento' }))
    await expect(painel.getByText(`Pedido #${numero} confirmado`)).toBeVisible()

    const cartao = painel.getByRole('link').filter({ hasText: `Pedido #${numero}` })
    pedidoId = Number((await cartao.getAttribute('href'))?.split('/').pop())
    await abrir(painel, `/admin/pedidos/${pedidoId}`)
    await apertar(painel.getByRole('button', { name: 'Encontrado' }).first())
    await salvarConferencia(painel)
    await apertar(painel.getByRole('button', { name: 'Iniciar separação' }))
    await expect(painel.getByText('Em separação').first()).toBeVisible()
  })

  // ---------------- Entregador (rotas do app) ----------------
  await test.step('entregador pega o pedido na fila e sai para a entrega', async () => {
    const termos = await chamar<{ versao: number }>(request, 'GET', '/api/legal/entregador')
    const { token } = await chamar<{ token: string }>(
      request,
      'POST',
      '/api/entregador/auth/login',
      {
        empresa: codigoEmpresa,
        identificador: entregador.usuario,
        senha: entregador.senha,
        termosVersao: termos.versao,
      },
    )
    const fila = await chamar<{ pedidos: { pedidoId: number }[] }>(
      request,
      'GET',
      '/api/entregador/fila',
      undefined,
      token,
    )
    expect(fila.pedidos.map((p) => p.pedidoId)).toContain(pedidoId)
    const corrida = await chamar<{ id: number }>(
      request,
      'POST',
      `/api/entregador/fila/${pedidoId}/iniciar-rota`,
      undefined,
      token,
    )
    const agora = Date.now()
    await chamar(
      request,
      'POST',
      `/api/entregador/entregas/${corrida.id}/posicoes`,
      {
        posicoes: [0, 1, 2].map((i) => ({
          latitude: -16.704 + i * 0.0005,
          longitude: -49.27 + i * 0.0008,
          precisaoM: 6,
          velocidadeMs: 8,
          registradaEm: new Date(agora - (2 - i) * 1000).toISOString(),
        })),
      },
      token,
    )

    // A loja vê quem está levando; o cliente vê que saiu.
    await abrir(painel, `/admin/pedidos/${pedidoId}`)
    await expect(painel.getByTestId('rastreio-entregador')).toHaveText(entregador.nome)
    await abrir(loja, linkDoPedido)
    await expect(loja.getByText(/Ver Carlos no mapa/)).toBeVisible()

    await chamar(request, 'POST', `/api/entregador/entregas/${corrida.id}/concluir`, {}, token)
  })

  await test.step('pedido entregue para a loja e para o cliente', async () => {
    await abrir(painel, `/admin/pedidos/${pedidoId}`)
    await expect(painel.getByText('Entregue').first()).toBeVisible()
    await abrir(loja, linkDoPedido)
    await expect(loja.getByText(/entregue|Concluído/i).first()).toBeVisible()
  })

  await test.step('lojista vê o pedido na franquia do mês', async () => {
    await abrir(page, '/admin/pagamentos')
    await expect(page.getByTestId('uso-texto')).toContainText('1')
    await expect(page.getByTestId('uso-texto')).toContainText('25')
  })

  await cliente.close()
  await balcao.close()
})
