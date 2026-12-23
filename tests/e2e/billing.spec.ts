import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { concluirCodigo, tokenDe } from './support'

/**
 * Billing de ponta a ponta, pela interface, contra o back de verdade com o
 * provedor de pagamento simulado (BILLING_PROVEDOR=simulado).
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 *
 * Sem essas variaveis, o teste e pulado. Nenhum valor e cobrado de verdade.
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

const id = Date.now().toString(36)
const NOME_DO_PLANO = `Plano E2E ${id}`
const CPF = '529.982.247-25'
const SENHA = 'Senha-12345'

async function chamar<T>(
  api: APIRequestContext,
  metodo: 'GET' | 'POST',
  caminho: string,
  corpo?: unknown,
  token?: string,
): Promise<T> {
  const resposta = await api.fetch(`${API}${caminho}`, {
    method: metodo,
    data: corpo,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  expect(
    resposta.ok(),
    `${metodo} ${caminho} -> ${resposta.status()} ${await resposta.text()}`,
  ).toBe(true)
  const texto = await resposta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

async function tokenDaPlataforma(api: APIRequestContext) {
  const token = await tokenDe(api, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  return token
}

/** Loja nova, so com o plano gratuito, e o e-mail do admin dela. */
async function criarLoja(api: APIRequestContext, apelido: string) {
  const slug = `e2e-${apelido}-${id}`
  await chamar(
    api,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: `Loja ${apelido} ${id}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    await tokenDaPlataforma(api),
  )
  return `${slug}@teste.local`
}

async function entrar(page: Page, email: string, senha: string, destino = '') {
  await page.goto(`/login${destino ? `?redirect=${destino}` : ''}`, {
    waitUntil: 'domcontentloaded',
  })
  // Sem esperar a hidratação, o envio cai no formulário nativo e recarrega a página vazia.
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await concluirCodigo(page)
}

/** O link visivel: no celular e o da barra de baixo; no desktop, o do menu lateral. */
const link = (page: Page, nome: string) => page.locator('a:visible', { hasText: nome }).first()

async function abrirContratacao(page: Page, email: string, periodo: 'Mensal' | 'Anual') {
  await entrar(page, email, SENHA)
  await expect(page).toHaveURL(/\/admin/)
  await link(page, 'Pagamentos').click()
  await expect(page.getByRole('heading', { name: 'Pagamentos', level: 1 })).toBeVisible()
  await page.getByTestId(`periodo-${periodo.toLowerCase()}`).click()
  const card = page.locator('[data-testid^="plano-"]', { hasText: NOME_DO_PLANO })
  await card.getByRole('button', { name: 'Contratar' }).click()
  await expect(
    page.getByRole('heading', { name: `Contratar o plano ${NOME_DO_PLANO}` }),
  ).toBeVisible()
}

/**
 * Envia pelo teclado: foca o botão e aperta Enter. Um clique normal tenta de
 * novo ao ver o botão sumir quando a tela troca; um clique forçado, no celular,
 * cai na barra de navegação fixa que cobre o pé da página.
 */
async function enviar(page: Page) {
  const botao = page.getByTestId('pagar')
  await expect(botao).toBeEnabled()
  await botao.focus()
  await page.keyboard.press('Enter')
}

async function preencherPagador(page: Page) {
  await page.getByTestId('pagador-nome').fill('Maria da Silva')
  await page.getByTestId('pagador-documento').fill('52998224725')
}

/** CRC16/CCITT-FALSE, o mesmo do BR Code do Pix. */
function crc16(texto: string): string {
  let crc = 0xffff
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8
    for (let i = 0; i < 8; i++)
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

test('super admin: vê os números da plataforma, o plano grátis e cria um plano novo', async ({
  page,
  request,
}) => {
  const resumo = await chamar<{ totalLojas: number; usuariosLojistas: number }>(
    request,
    'GET',
    '/api/plataforma/billing/resumo',
    undefined,
    await tokenDaPlataforma(request),
  )

  await entrar(page, PLATAFORMA_EMAIL!, PLATAFORMA_SENHA!, '/plataforma')
  await expect(page.getByRole('heading', { name: 'A plataforma em números' })).toBeVisible()
  await expect(page.getByTestId('numero-lojas')).toHaveText(String(resumo.totalLojas))
  await expect(page.getByTestId('numero-usuarios')).toHaveText(String(resumo.usuariosLojistas))
  await expect(page.getByTestId('lojas-por-plano')).toContainText('Grátis')

  // O plano grátis de nascença: 25 pedidos, sem domínio próprio e sem cores.
  await link(page, 'Planos').click()
  await expect(page.getByRole('heading', { name: 'Planos', level: 1 })).toBeVisible()
  const gratis = page.locator('[data-testid^="plano-"]', { hasText: 'Grátis' }).first()
  await expect(gratis).toContainText('25 pedidos por mês')
  await expect(gratis).toContainText('Domínio próprio (não incluído)')
  await expect(gratis).toContainText('Personalização de cores (não incluído)')

  // O grátis não tem preço e não pode ser desativado.
  await gratis.getByRole('link', { name: 'Editar' }).click()
  await expect(page.getByTestId('plano-gratuito')).toBeVisible()
  await expect(page.getByTestId('plano-ativo')).toBeDisabled()
  await page.goBack()

  // Plano pago novo: validações e criação.
  await page.getByTestId('novo-plano').click()
  await page.getByTestId('plano-salvar').click()
  await expect(page.getByText('Informe o nome do plano.')).toBeVisible()
  await expect(page.getByText('Informe o valor mensal.')).toBeVisible()
  await page.getByTestId('plano-mensal').click() // desliga o mensal: sobra nenhum período
  await page.getByTestId('plano-salvar').click()
  await expect(
    page.getByText('Ofereça o plano no período mensal, no anual ou nos dois.'),
  ).toBeVisible()
  await page.getByTestId('plano-mensal').click()

  await page.getByTestId('plano-nome').fill(NOME_DO_PLANO)
  await page.getByTestId('plano-descricao').fill('Pedidos ilimitados e a sua marca.')
  await page.getByTestId('plano-ilimitado').click()
  await expect(page.getByTestId('plano-limite')).toHaveCount(0)
  await page.getByTestId('plano-dominio').click()
  await page.getByTestId('plano-cores').click()
  await page.getByTestId('plano-valor-mensal').fill('9990')
  await expect(page.getByTestId('plano-valor-mensal')).toHaveValue(/99,90/)
  await page.getByTestId('plano-anual').click()
  await page.getByTestId('plano-valor-anual').fill('99900')
  await expect(
    page.getByText(/Equivale a .*83,25.*\/mês, 17% mais barato que o mensal\./),
  ).toBeVisible()
  await page.getByTestId('plano-salvar').click()

  await expect(page).toHaveURL(/\/plataforma\/planos$/)
  const novo = page.locator('[data-testid^="plano-"]', { hasText: NOME_DO_PLANO })
  await expect(novo).toContainText('99,90')
  await expect(novo).toContainText('999,00')
  await expect(novo).toContainText('Pedidos ilimitados')
  await expect(novo.getByTestId('plano-assinantes')).toContainText('0')

  // Nome repetido: a API recusa e a tela mostra a mensagem dela.
  await page.getByTestId('novo-plano').click()
  await page.getByTestId('plano-nome').fill(NOME_DO_PLANO.toLowerCase())
  await page.getByTestId('plano-valor-mensal').fill('1000')
  await page.getByTestId('plano-salvar').click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'Já existe um plano chamado' }),
  ).toBeVisible()
})

test('lojista: contrata por Pix, copia o código e o plano passa a valer quando paga', async ({
  page,
  request,
}) => {
  const email = await criarLoja(request, 'pix')
  await entrar(page, email, SENHA)
  await expect(page).toHaveURL(/\/admin/)
  await link(page, 'Pagamentos').click()

  // Começa no grátis: 0 de 25 pedidos.
  await expect(page.getByTestId('plano-atual-nome')).toHaveText('Grátis')
  await expect(page.getByTestId('uso-texto')).toContainText('0')
  await expect(page.getByTestId('uso-texto')).toContainText('25')

  // No anual o preço é por mês, com a economia.
  await page.getByTestId('periodo-anual').click()
  const card = page.locator('[data-testid^="plano-"]', { hasText: NOME_DO_PLANO })
  await expect(card.getByTestId('plano-preco')).toContainText('83,25')
  await expect(card.getByTestId('plano-preco')).toContainText('total de R$ 999,00 por ano')
  await expect(card).toContainText('Economize 17%')
  await card.getByRole('button', { name: 'Contratar' }).click()

  await expect(page.getByTestId('resumo-total')).toHaveText(/999,00/)
  // CPF inválido: a tela recusa antes de chamar a API.
  await page.getByTestId('pagador-nome').fill('Maria da Silva')
  await page.getByTestId('pagador-documento').fill('11111111111')
  await expect(page.getByTestId('pagador-documento')).toHaveValue('111.111.111-11')
  await enviar(page)
  await expect(page.getByText('CPF ou CNPJ inválido.')).toBeVisible()
  // O botão volta quando a validação do envio termina; só então se corrige o CPF.
  await expect(page.getByTestId('pagar')).toBeEnabled()
  await page.getByTestId('pagador-documento').fill('52998224725')
  await expect(page.getByTestId('pagador-documento')).toHaveValue(CPF)

  await expect(page.getByTestId('pagar')).toHaveText('Gerar Pix')
  await enviar(page)

  // Pix: QR Code, copia e cola válido (EMV + CRC), contagem de 30 minutos.
  await expect(page.getByTestId('pix')).toBeVisible()
  await expect(page.getByTestId('qrcode')).toBeVisible()
  const codigo = (await page.getByTestId('pix-codigo').textContent())!.trim()
  expect(codigo.startsWith('000201')).toBe(true)
  expect(codigo).toContain('br.gov.bcb.pix')
  expect(codigo).toContain('5406999.00')
  expect(crc16(codigo.slice(0, -4))).toBe(codigo.slice(-4))
  await expect(page.getByTestId('pix-contagem')).toHaveText(/^(29|30):\d\d$/)
  await page.getByTestId('pix-codigo-copiar').click()
  await expect(page.getByTestId('pix-codigo-copiar')).toContainText('Copiado!')

  // Enquanto não paga, o plano segue sendo o grátis e aparece o aviso na lista.
  await expect(page.getByTestId('simulacao')).toBeVisible()
  await page.getByTestId('simular-pagamento').click()
  await expect(page.getByTestId('pagamento-aprovado')).toBeVisible()
  await expect(page.getByTestId('pagamento-aprovado')).toContainText(NOME_DO_PLANO)

  await page.getByRole('link', { name: 'Ver meu plano' }).click()
  await expect(page.getByTestId('plano-atual-nome')).toHaveText(NOME_DO_PLANO)
  await expect(page.getByTestId('seu-plano')).toContainText('válido até')
  await expect(page.getByTestId('uso-plano')).toContainText('sem limite')
  await expect(page.getByTestId('historico')).toContainText('Pix')
  await expect(page.getByTestId('historico')).toContainText('Paga')
})

test('lojista: o Pix em aberto aparece na lista e a tela o retoma', async ({ page, request }) => {
  const email = await criarLoja(request, 'retoma')
  await abrirContratacao(page, email, 'Mensal')
  await preencherPagador(page)
  await enviar(page)
  await expect(page.getByTestId('pix')).toBeVisible()

  // Volta para a lista: o pagamento pendente continua ali.
  await page.getByRole('link', { name: 'Voltar' }).click()
  await expect(page.getByTestId('pagamento-pendente')).toContainText('Pix aguardando pagamento')
  await page.getByRole('link', { name: 'Ver pagamento' }).click()
  await expect(page.getByTestId('pix')).toBeVisible()
  await expect(page.getByTestId('pix-codigo')).toContainText('000201')

  // Desistir libera escolher outra forma.
  await page.getByRole('button', { name: 'Escolher outra forma de pagamento' }).click()
  await expect(page.getByTestId('metodo-cartao')).toBeVisible()
})

test('lojista: no cartão a bandeira é identificada ao digitar; pede 12x no anual e aprova', async ({
  page,
  request,
}) => {
  const email = await criarLoja(request, 'cartao')
  await abrirContratacao(page, email, 'Anual')
  await page.getByTestId('metodo-cartao').click()
  await preencherPagador(page)

  // A bandeira aparece nos primeiros dígitos.
  const numero = page.getByTestId('cartao-numero')
  const bandeira = page.getByTestId('cartao-bandeira')
  await expect(bandeira).toContainText('a bandeira é identificada na hora')
  const casos: Array<[string, string, string]> = [
    ['4', 'Visa', 'visa'],
    ['5555', 'Mastercard', 'mastercard'],
    ['6362', 'Elo', 'elo'],
    ['6062', 'Hipercard', 'hipercard'],
    ['3056', 'Diners Club', 'diners'],
    ['3782', 'American Express', 'amex'],
  ]
  for (const [digitos, nome, marca] of casos) {
    await numero.fill('')
    await numero.pressSequentially(digitos)
    await expect(bandeira).toHaveText(`Bandeira identificada: ${nome}`)
    await expect(page.locator(`[data-brand="${marca}"]`).first()).toBeVisible()
  }
  // Amex: CVV de 4 dígitos.
  await expect(page.getByText('(4 dígitos)')).toBeVisible()
  await numero.fill('')
  await numero.pressSequentially('4111111111111111')
  await expect(numero).toHaveValue('4111 1111 1111 1111')
  await expect(page.getByText('(3 dígitos)')).toBeVisible()
  await expect(bandeira).toHaveText('Bandeira identificada: Visa')

  // Parcelamento: à vista ou até 12x sem juros (plano anual).
  const parcelas = page.getByTestId('cartao-parcelas')
  await expect(parcelas.locator('option').first()).toContainText('À vista')
  await expect(parcelas.locator('option').last()).toContainText('12x de R$ 83,25 sem juros')

  // Dados inválidos.
  await numero.fill('')
  await numero.pressSequentially('4111111111111112')
  await page.getByTestId('cartao-titular').fill('M')
  await page.getByTestId('cartao-validade').pressSequentially('0120')
  await expect(page.getByTestId('cartao-validade')).toHaveValue('01/20')
  await page.getByTestId('cartao-cvv').fill('12')
  await enviar(page)
  await expect(page.getByText('Número de cartão inválido.')).toBeVisible()
  await expect(page.getByText('Informe o nome impresso no cartão.')).toBeVisible()
  await expect(page.getByText('Validade inválida ou vencida.')).toBeVisible()
  await expect(page.getByText('O código de segurança tem 3 dígitos.')).toBeVisible()
  // O botão volta quando a validação do envio termina; só então se corrigem os campos.
  await expect(page.getByTestId('pagar')).toBeEnabled()

  // Cartão válido, em 12x.
  await numero.fill('')
  await numero.pressSequentially('4111111111111111')
  await page.getByTestId('cartao-titular').fill('Maria da Silva')
  await page.getByTestId('cartao-validade').fill('')
  await page.getByTestId('cartao-validade').pressSequentially('1232')
  await page.getByTestId('cartao-cvv').fill('123')
  await parcelas.selectOption('12')
  await expect(page.getByTestId('pagar')).toHaveText(/Pagar .*999,00/)
  await enviar(page)

  await expect(page.getByTestId('pagamento-aprovado')).toBeVisible()
  await expect(page.getByTestId('pagamento-aprovado')).toContainText('Visa final 1111')
  await expect(page.getByTestId('pagamento-aprovado')).toContainText('12x de R$ 83,25')
  await page.getByRole('link', { name: 'Ver meu plano' }).click()
  await expect(page.getByTestId('plano-atual-nome')).toHaveText(NOME_DO_PLANO)
})

test('lojista: cartão recusado mostra o motivo e deixa tentar de novo, sem guardar o número', async ({
  page,
  request,
}) => {
  const email = await criarLoja(request, 'recusa')
  await abrirContratacao(page, email, 'Mensal')
  await page.getByTestId('metodo-cartao').click()
  await preencherPagador(page)
  await page.getByTestId('cartao-numero').pressSequentially('4000000000000002')
  await page.getByTestId('cartao-titular').fill('Maria da Silva')
  await page.getByTestId('cartao-validade').pressSequentially('1232')
  await page.getByTestId('cartao-cvv').fill('123')
  await enviar(page)

  await expect(page.getByTestId('pagamento-recusado')).toBeVisible()
  await expect(page.getByTestId('pagamento-recusado')).toContainText('recusado pelo banco emissor')
  await page.getByRole('button', { name: 'Tentar de novo' }).click()
  // O número digitado não fica na tela depois do envio.
  await page.getByTestId('metodo-cartao').click()
  await expect(page.getByTestId('cartao-numero')).toHaveValue('')
  await expect(page.getByTestId('cartao-cvv')).toHaveValue('')
})

test('lojista: o boleto mostra a linha digitável, copia e o plano vale quando é pago', async ({
  page,
  request,
}) => {
  const email = await criarLoja(request, 'boleto')
  await abrirContratacao(page, email, 'Mensal')
  await page.getByTestId('metodo-boleto').click()
  await preencherPagador(page)
  await expect(page.getByTestId('pagar')).toHaveText('Gerar boleto')
  await enviar(page)

  await expect(page.getByTestId('boleto')).toBeVisible()
  const linha = (await page.getByTestId('boleto-linha').textContent())!.trim()
  expect(linha).toMatch(/^\d{5}\.\d{5} \d{5}\.\d{6} \d{5}\.\d{6} \d \d{14}$/)
  // Os últimos 10 dígitos são o valor em centavos: R$ 99,90.
  expect(linha.replace(/\D/g, '').endsWith('0000009990')).toBe(true)
  const barras = (await page.getByTestId('boleto-barras').textContent())!.trim()
  expect(barras).toMatch(/^\d{44}$/)
  await expect(page.getByTestId('boleto-vencimento')).toHaveText(/\d{2}\/\d{2}\/\d{4}/)
  await expect(page.getByText('até 3 dias úteis')).toBeVisible()
  await page.getByTestId('boleto-linha-copiar').click()
  await expect(page.getByTestId('boleto-linha-copiar')).toContainText('Copiado!')

  await page.getByTestId('simular-pagamento').click()
  await expect(page.getByTestId('pagamento-aprovado')).toBeVisible()
})

test('lojista: depois de assinar, ajusta a renovação automática por e-mail', async ({
  page,
  request,
}) => {
  const email = await criarLoja(request, 'renova')
  await abrirContratacao(page, email, 'Mensal')
  await preencherPagador(page)
  await enviar(page)
  await page.getByTestId('simular-pagamento').click()
  await expect(page.getByTestId('pagamento-aprovado')).toBeVisible()

  // A renovação nasce ligada, por Pix, com o e-mail do admin e o próximo vencimento.
  await page.goto('/admin/pagamentos')
  await page.waitForLoadState('networkidle')
  const cartao = page.getByTestId('renovacao')
  await expect(cartao).toContainText('Renovação automática por e-mail')
  await expect(cartao).toContainText('5 dias antes do vencimento')
  await expect(cartao).toContainText('O código nunca vai no e-mail')
  await expect(cartao.getByTestId('renovacao-proximo')).toContainText(/\d{2}\/\d{2}\/\d{4}/)
  await expect(cartao.getByLabel('E-mail que recebe o pagamento')).toHaveValue(email)
  await expect(cartao.getByLabel('Nome de quem paga')).toHaveValue('Maria da Silva')

  // Muda para boleto, dia 12 e outro e-mail.
  await cartao.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Dia 12', exact: true }).click()
  await cartao.getByText('Boleto', { exact: true }).click()
  await cartao.getByLabel('E-mail que recebe o pagamento').fill('financeiro@teste.local')
  await cartao.getByTestId('renovacao-salvar').focus()
  await page.keyboard.press('Enter')
  await expect(cartao.getByRole('status')).toContainText('Renovação salva.')

  await page.reload()
  await page.waitForLoadState('networkidle')
  await expect(page.getByTestId('renovacao').getByRole('combobox')).toContainText('Dia 12')
  await expect(
    page.getByTestId('renovacao').getByLabel('E-mail que recebe o pagamento'),
  ).toHaveValue('financeiro@teste.local')
})
