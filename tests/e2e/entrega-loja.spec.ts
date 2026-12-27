import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  lojaPronta,
  produto,
  semBack,
  SENHA,
  type LojaPronta,
} from './support'

/**
 * A entrega vista pela loja (RF-E08, RF-E09, RF-A14, T3.2):
 * - o entregador (pelas rotas do app) devolve com o motivo: o painel mostra quem devolveu e por
 *   quê, e o pedido volta para a fila;
 * - outro entregador pega; a atendente marca como entregue porque o app dele falhou: fica
 *   registrado quem foi, e a devolução anterior continua listada;
 * - o admin libera um pedido travado para outro entregador, com o motivo.
 * A atendente confirma o pedido colando a linha do número copiada da mensagem do WhatsApp (RF-C11).
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const DESTINO = { latitude: -16.699776, longitude: -49.258056 }

async function pedidoNaFila(
  api: APIRequestContext,
  loja: LojaPronta,
  produtoId: number,
): Promise<{ id: number; numero: string; acompanhamentoToken: string }> {
  const sessao = await chamar<{ token: string }>(api, 'POST', `/api/public/${loja.slug}/sessao`)
  const pedido = await chamar<{ id: number; numero: string; acompanhamentoToken: string }>(
    api,
    'POST',
    `/api/public/${loja.slug}/pedidos`,
    {
      cliente: { nome: 'Cliente Entrega', telefone: '62977776666' },
      tipo: 'entrega',
      endereco: {
        rua: 'Rua 1135',
        numero: '210',
        bairro: 'Setor Marista',
        cidade: 'Goiânia',
        uf: 'GO',
        ...DESTINO,
      },
      formaPagamento: 'dinheiro',
      itens: [{ produtoId, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
    sessao.token,
  )
  return pedido
}

async function entregador(api: APIRequestContext, loja: LojaPronta, usuario: string) {
  await chamar(
    api,
    'POST',
    '/api/admin/entregadores',
    { nome: `Moto ${usuario}`, username: usuario, senha: 'Segredo-123', ativo: true },
    loja.token,
  )
  const termos = await chamar<{ versao: number }>(api, 'GET', '/api/legal/entregador')
  const { token } = await chamar<{ token: string }>(api, 'POST', '/api/entregador/auth/login', {
    empresa: loja.slug,
    identificador: usuario,
    senha: 'Segredo-123',
    termosVersao: termos.versao,
  })
  return token
}

async function iniciarRota(api: APIRequestContext, token: string, pedidoId: number) {
  return chamar<{ id: number }>(
    api,
    'POST',
    `/api/entregador/fila/${pedidoId}/iniciar-rota`,
    undefined,
    token,
  )
}

async function abrirPedido(page: Page, pedidoId: number) {
  await abrir(page, `/admin/pedidos/${pedidoId}`)
  await expect(page.getByTestId('entrega-do-pedido')).toBeVisible()
}

test('devolução com motivo, conclusão pela atendente e liberação pelo admin, com o registro de quem fez', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(180_000)
  const loja = await lojaPronta(request, 'entrega')
  const produtoId = await produto(request, loja, 'Arroz 5kg', 25)
  await chamar(
    request,
    'POST',
    '/api/admin/atendentes',
    { nome: 'Carla Caixa', usuario: 'carla', senha: SENHA, ativo: true },
    loja.token,
  )

  // A atendente confirma colando a linha do número como veio na mensagem do WhatsApp.
  const pedido = await pedidoNaFila(request, loja, produtoId)
  const atendente = await browser.newPage()
  await abrir(atendente, '/login')
  await atendente.getByTestId('perfil-atendente').click()
  await atendente.getByLabel('Código da empresa').fill(loja.slug)
  await atendente.getByLabel('Usuário').fill('carla')
  await atendente.getByLabel('Senha').fill(SENHA)
  await atendente.getByLabel('Senha').press('Enter')
  await expect(atendente).toHaveURL(/\/admin/)

  // T1.6/T1.10: o link da mensagem abre a confirmação já buscada, mas não confirma sozinho.
  await abrir(atendente, `/p/${pedido.numero}`)
  await expect(atendente).toHaveURL(/\/admin\/pedidos\?confirmar=/)
  const campo = atendente.getByLabel('Número do pedido')
  await expect(campo).toHaveValue(pedido.numero)
  await expect(atendente.getByRole('button', { name: 'Confirmar recebimento' })).toBeVisible()
  const pendente = await chamar<{ status: string }>(
    request,
    'GET',
    `/api/admin/pedidos/pendentes/${pedido.numero}`,
    undefined,
    loja.token,
  )
  expect(pendente.status).toBe('pendente')

  // RF-C11: colando a linha do número como veio na mensagem também acha o pedido.
  await abrir(atendente, '/admin/pedidos')
  await campo.fill(`Numero do pedido: \`\`\`${pedido.numero}\`\`\``)
  await campo.press('Enter')
  await apertar(atendente.getByRole('button', { name: 'Confirmar recebimento' }))
  await expect(atendente.getByText(`Pedido #${pedido.numero} confirmado`)).toBeVisible()
  await chamar(
    request,
    'PATCH',
    `/api/admin/pedidos/${pedido.id}/status`,
    { status: 'em_separacao' },
    loja.token,
  )

  // 1) O entregador devolve pelo app, com o motivo.
  const primeiro = await entregador(request, loja, `ana${Date.now().toString(36)}`)
  const corrida = await iniciarRota(request, primeiro, pedido.id)
  await chamar(
    request,
    'POST',
    `/api/entregador/entregas/${corrida.id}/devolver`,
    { motivo: 'Cliente ausente' },
    primeiro,
  )
  await entrar(page, loja.email)
  await abrirPedido(page, pedido.id)
  await expect(page.getByTestId('entrega-status')).toHaveText('Devolvida')
  await expect(page.getByTestId('entrega-devolvida')).toContainText('Devolvida pelo entregador')
  await expect(page.getByTestId('entrega-devolvida')).toContainText('Motivo: Cliente ausente')
  await expect(page.getByTestId('entrega-devolvida')).toContainText('voltou para a fila')

  // 2) Outro entregador pega; o app dele falha e a atendente marca como entregue.
  const segundo = await entregador(request, loja, `bruno${Date.now().toString(36)}`)
  await iniciarRota(request, segundo, pedido.id)
  await abrirPedido(atendente, pedido.id)
  await expect(atendente.getByTestId('entrega-status')).toHaveText('A caminho')
  await expect(atendente.getByTestId('entrega-devolucoes')).toContainText('Cliente ausente')
  await apertar(atendente.getByTestId('entrega-marcar-entregue'))
  await atendente.getByTestId('entrega-observacao-loja').fill('Cliente confirmou por telefone')
  await apertar(atendente.getByTestId('entrega-confirmar-entregue'))
  await expect(atendente.getByTestId('entrega-status')).toHaveText('Entregue')
  await expect(atendente.getByTestId('entrega-observacao')).toContainText(
    'Marcada como entregue por Carla Caixa',
  )
  await expect(atendente.getByTestId('entrega-observacao')).toContainText(
    'Cliente confirmou por telefone',
  )
  // O entregador fica livre: a fila do app volta a mostrar pedidos.
  const fila = await chamar<{ corridaAtivaId?: number }>(
    request,
    'GET',
    '/api/entregador/fila',
    undefined,
    segundo,
  )
  expect(fila.corridaAtivaId ?? null).toBeNull()

  // 3) Outro pedido trava com um entregador: o admin libera para outro, com o motivo.
  const travado = await pedidoNaFila(request, loja, produtoId)
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: travado.numero },
    loja.token,
  )
  await chamar(
    request,
    'PATCH',
    `/api/admin/pedidos/${travado.id}/status`,
    { status: 'em_separacao' },
    loja.token,
  )
  await iniciarRota(request, primeiro, travado.id)
  await abrirPedido(page, travado.id)
  await apertar(page.getByTestId('entrega-liberar'))
  await page.getByTestId('entrega-motivo-liberar').fill('Celular do entregador sem bateria')
  await apertar(page.getByTestId('entrega-confirmar-liberar'))
  await expect(page.getByTestId('entrega-status')).toHaveText('Devolvida')
  await expect(page.getByTestId('entrega-devolvida')).toContainText('Liberada por Lia')
  await expect(page.getByTestId('entrega-devolvida')).toContainText(
    'Motivo: Celular do entregador sem bateria',
  )
  // Voltou para a fila: o primeiro entregador, livre, já vê o pedido.
  const filaDeNovo = await chamar<{ pedidos: { pedidoId: number }[] }>(
    request,
    'GET',
    '/api/entregador/fila',
    undefined,
    primeiro,
  )
  expect(filaDeNovo.pedidos.map((p) => p.pedidoId)).toContain(travado.id)
  await atendente.close()
})

test('código de entrega: a loja liga, o cliente vê, o entregador só conclui com ele', async ({
  browser,
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'codigo')
  const produtoId = await produto(request, loja, 'Feijão 1kg', 9)
  const caminho = '/api/admin/entregadores/codigo-entrega'

  await entrar(page, loja.email)
  await abrir(page, '/admin/entregadores')
  const chave = page.getByTestId('codigo-entrega-ativo')
  await expect(chave).toHaveAttribute('aria-checked', 'false')
  await apertar(chave)
  await expect(chave).toHaveAttribute('aria-checked', 'true')
  await expect
    .poll(
      async () =>
        (await chamar<{ ativo: boolean }>(request, 'GET', caminho, undefined, loja.token)).ativo,
    )
    .toBe(true)

  const pedido = await pedidoNaFila(request, loja, produtoId)
  const cliente = await (await browser.newContext()).newPage()
  const link = `/${loja.slug}/pedido/${pedido.numero}?t=${pedido.acompanhamentoToken}`
  // Antes de a loja confirmar, o cliente ainda não tem código.
  await abrir(cliente, link)
  await expect(cliente.getByText('Falta enviar a mensagem')).toBeVisible()
  await expect(cliente.getByTestId('codigo-de-entrega')).toHaveCount(0)

  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: pedido.numero },
    loja.token,
  )
  await chamar(
    request,
    'PATCH',
    `/api/admin/pedidos/${pedido.id}/status`,
    { status: 'em_separacao' },
    loja.token,
  )
  const moto = await entregador(request, loja, `caio${Date.now().toString(36)}`)
  const corrida = await iniciarRota(request, moto, pedido.id)

  await abrir(cliente, link)
  const cartao = cliente.getByTestId('codigo-de-entrega')
  await expect(cartao).toContainText('só quando receber o pedido')
  const codigo = (await cartao.locator('strong > span').first().textContent())!.trim()
  expect(codigo).toMatch(/^\d{4}$/)

  await abrirPedido(page, pedido.id)
  await expect(page.getByTestId('entrega-codigo')).toContainText(codigo)

  const concluir = `/api/entregador/entregas/${corrida.id}/concluir`
  const errado = codigo === '0000' ? '1111' : '0000'
  await expect(chamar(request, 'POST', concluir, { codigo: errado }, moto)).rejects.toThrow()
  await chamar(request, 'POST', concluir, { codigo }, moto)

  await abrirPedido(page, pedido.id)
  await expect(page.getByTestId('entrega-codigo-conferido')).toBeVisible()
  await abrir(cliente, link)
  await expect(cliente.getByText('Obrigado pela preferência!')).toBeVisible()
  await expect(cliente.getByTestId('codigo-de-entrega')).toHaveCount(0)
})
