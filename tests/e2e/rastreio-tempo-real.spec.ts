import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

/**
 * Rastreio em tempo real, de ponta a ponta, contra o back de verdade.
 *
 * O teste faz o papel do app do entregador: inicia a corrida e envia as
 * posições pelas mesmas rotas que o app usa (lotes em `/posicoes`, rota em
 * `/rota`). Uma única página de rastreio do cliente fica aberta o tempo todo,
 * e a cada lote o teste confere que a moto desenhada no mapa chegou à última
 * posição enviada — inclusive quando o entregador sai da rota e o app manda
 * um caminho novo.
 *
 * Precisa do back no ar e de um admin da plataforma:
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 * Sem essas variáveis, o teste é pulado.
 */

const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

/** A página busca a cada 2 s e a moto desliza até 3 s (medido: ~4 s); 8 s é o teto aceito. */
const PRAZO_POR_LOTE_MS = 8_000
/** Leituras em cima da rota são desenhadas exatamente onde chegaram. */
const TOLERANCIA_M = 10

type Ponto = { lat: number; lng: number }

const LOJA: Ponto = { lat: -16.704058, lng: -49.270077 }
const DESTINO: Ponto = { lat: -16.699776, lng: -49.258056 }

test.skip(!API || !PLATAFORMA_EMAIL || !PLATAFORMA_SENHA, 'precisa do back local (E2E_API_URL)')
test.describe.configure({ mode: 'serial' })

function distanciaM(a: Ponto, b: Ponto): number {
  const rad = (g: number) => (g * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

/** Pontos igualmente espaçados de `de` até `ate`. */
function linha(de: Ponto, ate: Ponto, partes: number): Ponto[] {
  return Array.from({ length: partes + 1 }, (_, i) => ({
    lat: de.lat + ((ate.lat - de.lat) * i) / partes,
    lng: de.lng + ((ate.lng - de.lng) * i) / partes,
  }))
}

async function chamar<T>(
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
  expect(
    resposta.ok(),
    `${metodo} ${caminho} -> ${resposta.status()} ${await resposta.text()}`,
  ).toBe(true)
  const texto = await resposta.text()
  return (texto ? JSON.parse(texto) : undefined) as T
}

async function posicaoDaMoto(page: Page): Promise<Ponto | undefined> {
  const moto = page.getByTestId('entregador-no-mapa')
  const [lat, lng] = await Promise.all([
    moto.getAttribute('data-lat'),
    moto.getAttribute('data-lng'),
  ])
  return lat && lng ? { lat: Number(lat), lng: Number(lng) } : undefined
}

/** Espera a moto do cliente chegar a `alvo` e devolve quanto tempo levou. */
async function esperarMotoEm(page: Page, alvo: Ponto, enviadoEm: number): Promise<number> {
  await expect
    .poll(
      async () => {
        const moto = await posicaoDaMoto(page)
        return moto ? distanciaM(moto, alvo) : Number.POSITIVE_INFINITY
      },
      { timeout: PRAZO_POR_LOTE_MS, intervals: [250] },
    )
    .toBeLessThan(TOLERANCIA_M)
  return Date.now() - enviadoEm
}

test('a moto no mapa do cliente acompanha as posições enviadas pelo app', async ({
  page,
  request,
}) => {
  test.setTimeout(240_000)
  const id = Date.now().toString(36)
  const slug = `e2e-rastreio-${id}`

  // Loja aberta, com um produto e um entregador.
  const plataforma = await chamar<{ token: string }>(request, 'POST', '/api/auth/login', {
    email: PLATAFORMA_EMAIL,
    senha: PLATAFORMA_SENHA,
  })
  await chamar(
    request,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: `Rastreio ${id}`,
      adminNome: 'Admin E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: 'senha12345',
    },
    plataforma.token,
  )
  const admin = await chamar<{ token: string }>(request, 'POST', '/api/auth/login', {
    email: `${slug}@teste.local`,
    senha: 'senha12345',
  })
  await chamar(
    request,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: `Rastreio ${id}`,
      latitude: LOJA.lat,
      longitude: LOJA.lng,
      lojaAberta: true,
      horarios: Array.from({ length: 7 }, (_, i) => ({ diaSemana: i + 1, aberto: true })),
      formasPagamento: [{ tipo: 'dinheiro', ativo: true }],
    },
    admin.token,
  )
  const categoria = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Mercearia', ativo: true },
    admin.token,
  )
  const produto = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/produtos',
    { nome: 'Arroz 5kg', categoriaId: categoria.id, preco: 25, ativo: true },
    admin.token,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/entregadores',
    { nome: 'Carla Moto', username: `carla${id}`, senha: 'segredo123', ativo: true },
    admin.token,
  )

  // Pedido do cliente, confirmado e pronto para sair.
  const sessao = await chamar<{ token: string }>(request, 'POST', `/api/public/${slug}/sessao`)
  const pedido = await chamar<{ id: number; numero: string; acompanhamentoToken: string }>(
    request,
    'POST',
    `/api/public/${slug}/pedidos`,
    {
      cliente: { nome: 'Cliente E2E', telefone: '62977776666' },
      tipo: 'entrega',
      endereco: {
        rua: 'Rua 1135',
        numero: '210',
        bairro: 'Setor Marista',
        cidade: 'Goiânia',
        uf: 'GO',
        latitude: DESTINO.lat,
        longitude: DESTINO.lng,
      },
      formaPagamento: 'dinheiro',
      itens: [{ produtoId: produto.id, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
    sessao.token,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: pedido.numero },
    admin.token,
  )
  await chamar(
    request,
    'PATCH',
    `/api/admin/pedidos/${pedido.id}/status`,
    { status: 'em_separacao' },
    admin.token,
  )

  // Daqui em diante, o teste é o app do entregador. No primeiro acesso ele marca o aceite dos
  // termos de uso, que vai junto do login.
  const termos = await chamar<{ versao: number }>(request, 'GET', '/api/legal/entregador')
  const entregador = await chamar<{ token: string }>(
    request,
    'POST',
    '/api/entregador/auth/login',
    {
      empresa: slug,
      identificador: `carla${id}`,
      senha: 'segredo123',
      termosVersao: termos.versao,
    },
  )
  // O destino do pedido e gravado em segundo plano depois da confirmacao.
  await expect
    .poll(async () => {
      const fila = await chamar<{ pedidos: { pedidoId: number; latitude?: number }[] }>(
        request,
        'GET',
        '/api/entregador/fila',
        undefined,
        entregador.token,
      )
      return fila.pedidos.find((p) => p.pedidoId === pedido.id)?.latitude
    })
    .toBeDefined()
  const corrida = await chamar<{ id: number }>(
    request,
    'POST',
    `/api/entregador/fila/${pedido.id}/iniciar-rota`,
    undefined,
    entregador.token,
  )

  const enviarRota = (pontos: Ponto[]) =>
    chamar(
      request,
      'PUT',
      `/api/entregador/entregas/${corrida.id}/rota`,
      {
        pontos: pontos.map((p) => [p.lng, p.lat]),
        distanciaM: Math.round(distanciaM(pontos[0]!, pontos.at(-1)!)),
        duracaoS: Math.round(distanciaM(pontos[0]!, pontos.at(-1)!) / 8),
      },
      entregador.token,
    )
  /** Um lote como o do app: uma leitura por segundo, a mais recente agora. */
  const enviarLote = async (leituras: Ponto[]) => {
    const agora = Date.now()
    await chamar(
      request,
      'POST',
      `/api/entregador/entregas/${corrida.id}/posicoes`,
      {
        posicoes: leituras.map((p, i) => ({
          latitude: Number(p.lat.toFixed(7)),
          longitude: Number(p.lng.toFixed(7)),
          precisaoM: 6,
          velocidadeMs: 8,
          registradaEm: new Date(agora - (leituras.length - 1 - i) * 1000).toISOString(),
        })),
      },
      entregador.token,
    )
    return Date.now()
  }

  // Trajeto reto loja -> destino em 120 pontos (~11 m cada, 8 m/s com 1 leitura/s).
  const trajeto = linha(LOJA, DESTINO, 120)
  const atrasos: number[] = []
  // Como no app: a rota sai primeiro e as primeiras posições só chegam no
  // próximo lote. O cliente abre a página justamente nesse intervalo.
  await enviarRota(trajeto)
  // Bloqueadores de rastreamento cortam URLs de pedido terminadas em /tracking:
  // a página não pode depender de um endereço com esse nome.
  await page.route(/\/orders\/[^/]+\/tracking/i, (rota) => rota.abort())
  await page.goto(
    `/${slug}/pedido/${pedido.numero}/rastreio?t=${encodeURIComponent(pedido.acompanhamentoToken)}`,
  )
  await expect(page.getByText('está levando seu pedido')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('Aguardando a primeira posição')).toBeVisible()
  // Deixa passar vários ciclos de busca sem nenhuma posição.
  await page.waitForTimeout(10_000)
  // Sem posição nenhuma, a moto ainda não foi posicionada no mapa.
  await expect(page.getByTestId('entregador-no-mapa')).not.toHaveAttribute('data-lat')

  const enviadoPrimeiro = await enviarLote(trajeto.slice(0, 2))
  atrasos.push(await esperarMotoEm(page, trajeto[1]!, enviadoPrimeiro))

  // Seis lotes de 8 leituras, como o app manda a cada 8 s.
  for (let lote = 0; lote < 6; lote++) {
    const leituras = trajeto.slice(2 + lote * 8, 2 + (lote + 1) * 8)
    const enviadoEm = await enviarLote(leituras)
    atrasos.push(await esperarMotoEm(page, leituras.at(-1)!, enviadoEm))
  }

  // O painel da loja (admin ou atendente) acompanha a mesma corrida, com o nome inteiro.
  const daLoja = await chamar<{
    ativo: boolean
    entregadorNome: string
    posicao: { latitude: number }
    rota: number[][]
  }>(request, 'GET', `/api/admin/pedidos/${pedido.id}/rastreio`, undefined, admin.token)
  expect(daLoja.ativo).toBe(true)
  expect(daLoja.entregadorNome).toBe('Carla Moto')
  expect(daLoja.posicao.latitude).toBeTruthy()
  expect(daLoja.rota.length).toBeGreaterThan(10)

  // Mudou de localizacao: saiu da rota por uma rua ao lado e o app traçou
  // um caminho novo a partir dali. O cliente redesenha e segue a moto.
  const ultimo = trajeto[49]!
  const desvio = { lat: ultimo.lat - 0.0018, lng: ultimo.lng + 0.0004 } // ~200 m ao sul
  const caminhoDoDesvio = linha(ultimo, desvio, 20)
  const novaRota = [...caminhoDoDesvio, ...linha(desvio, DESTINO, 60).slice(1)]
  await enviarRota(novaRota)
  for (let lote = 0; lote < 2; lote++) {
    const leituras = caminhoDoDesvio.slice(1 + lote * 8, 1 + (lote + 1) * 8)
    const enviadoEm = await enviarLote(leituras)
    atrasos.push(await esperarMotoEm(page, leituras.at(-1)!, enviadoEm))
  }

  test.info().annotations.push({
    type: 'atraso por lote (ms)',
    description: atrasos.join(', '),
  })
  console.log(`atraso até a moto chegar na tela, por lote (ms): ${atrasos.join(', ')}`)

  // Entregue: o cliente vê o fim da corrida.
  await chamar(
    request,
    'POST',
    `/api/entregador/entregas/${corrida.id}/concluir`,
    {},
    entregador.token,
  )
  await expect(page.getByText(/Pedido finalizado|Entregue/).first()).toBeVisible({
    timeout: PRAZO_POR_LOTE_MS,
  })
})
