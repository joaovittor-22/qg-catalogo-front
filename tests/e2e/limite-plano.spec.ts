import { expect, test, type APIRequestContext } from '@playwright/test'

/**
 * Plano grátis (25 pedidos por mês) contra o back de verdade: o pedido só aparece para a loja
 * depois que o atendente digita o número, e confirmar o 26º do mês dá um erro claro.
 *
 *   E2E_API_URL=http://localhost:8080 E2E_PLATAFORMA_EMAIL=... E2E_PLATAFORMA_SENHA=...
 */
const API = process.env.E2E_API_URL
const PLATAFORMA_EMAIL = process.env.E2E_PLATAFORMA_EMAIL
const PLATAFORMA_SENHA = process.env.E2E_PLATAFORMA_SENHA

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

/** Loja nova no plano grátis, aberta, com um produto; devolve o slug e o token do admin. */
async function lojaComProduto(api: APIRequestContext, apelido: string) {
  const id = `${Date.now().toString(36)}${test.info().project.name.slice(0, 3)}`
  const slug = `e2e-${apelido}-${id}`
  const { token: plataforma } = await chamar<{ token: string }>(api, 'POST', '/api/auth/login', {
    email: PLATAFORMA_EMAIL,
    senha: PLATAFORMA_SENHA,
  })
  await chamar(
    api,
    'POST',
    '/api/plataforma/tenants',
    {
      slug,
      nome: `Limite ${id}`,
      adminNome: 'Lojista E2E',
      adminEmail: `${slug}@teste.local`,
      adminSenha: SENHA,
    },
    plataforma,
  )
  const { token } = await chamar<{ token: string }>(api, 'POST', '/api/auth/login', {
    email: `${slug}@teste.local`,
    senha: SENHA,
  })
  await chamar(
    api,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: `Limite ${id}`,
      lojaAberta: true,
      horarios: Array.from({ length: 7 }, (_, i) => ({ diaSemana: i + 1, aberto: true })),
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
  const produto = await chamar<{ id: number }>(
    api,
    'POST',
    '/api/admin/produtos',
    { nome: 'Arroz 5kg', categoriaId: categoria.id, preco: 25, ativo: true },
    token,
  )
  return { slug, email: `${slug}@teste.local`, token, produtoId: produto.id }
}

async function pedidoDoCliente(api: APIRequestContext, slug: string, produtoId: number, n: number) {
  const sessao = await chamar<{ token: string }>(api, 'POST', `/api/public/${slug}/sessao`)
  return chamar<{ id: number; numero: string }>(
    api,
    'POST',
    `/api/public/${slug}/pedidos`,
    {
      cliente: { nome: `Cliente ${n}`, telefone: `629${String(n).padStart(8, '0')}` },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens: [{ produtoId, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
    sessao.token,
  )
}

test('plano grátis: o 26º pedido do mês não é confirmado e a tela explica o limite', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaComProduto(request, 'limite')
  const pedidos = []
  for (let n = 1; n <= 26; n++)
    pedidos.push(await pedidoDoCliente(request, loja.slug, loja.produtoId, n))
  for (const pedido of pedidos.slice(0, 25))
    await chamar(
      request,
      'POST',
      '/api/admin/pedidos/confirmar',
      { numero: pedido.numero },
      loja.token,
    )
  const vigesimoSexto = pedidos[25]!

  // Pendente não aparece para a loja: nem na lista, nem pelo id.
  const lista = await chamar<{ numero: string }[]>(
    request,
    'GET',
    '/api/admin/pedidos',
    undefined,
    loja.token,
  )
  expect(lista.map((p) => p.numero)).not.toContain(vigesimoSexto.numero)
  expect(lista).toHaveLength(25)
  const peloId = await request.get(`${API}/api/admin/pedidos/${vigesimoSexto.id}`, {
    headers: { Authorization: `Bearer ${loja.token}` },
  })
  expect(peloId.status()).toBe(404)

  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await page.getByLabel('E-mail').fill(loja.email)
  await page.getByLabel('Senha').fill(SENHA)
  await page.getByLabel('Senha').press('Enter')
  await expect(page).toHaveURL(/\/admin/)
  await page.goto('/admin/pedidos')
  await page.waitForLoadState('networkidle')

  // Sem aba de pendentes.
  await expect(page.getByRole('button', { name: /Pendentes/ })).toHaveCount(0)

  await page.getByLabel('Número do pedido').fill(vigesimoSexto.numero)
  await page.getByLabel('Número do pedido').press('Enter')
  await expect(page.getByText(`#${vigesimoSexto.numero} · Cliente 26`)).toBeVisible()
  await page.getByRole('button', { name: 'Confirmar recebimento' }).focus()
  await page.keyboard.press('Enter')

  const alerta = page.getByRole('alert').filter({ hasText: 'Limite do plano' })
  await expect(alerta).toContainText(
    'Limite do plano Grátis atingido: 25 de 25 pedidos confirmados neste mês.',
  )
  await expect(alerta).toContainText(
    `O pedido #${vigesimoSexto.numero} não foi confirmado e continua pendente.`,
  )
  await expect(alerta).toContainText('A franquia renova em 1º de')
  await expect(alerta.getByRole('link', { name: 'Ver planos' })).toHaveAttribute(
    'href',
    '/admin/pagamentos',
  )

  // Com a franquia cheia o cardápio também recusa pedido novo, com o motivo.
  const sessao = await chamar<{ token: string }>(request, 'POST', `/api/public/${loja.slug}/sessao`)
  const recusado = await request.post(`${API}/api/public/${loja.slug}/pedidos`, {
    headers: { Authorization: `Bearer ${sessao.token}` },
    data: {
      cliente: { nome: 'Cliente 27', telefone: '62900000027' },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens: [{ produtoId: loja.produtoId, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
  })
  expect(recusado.status()).toBe(422)
  expect(await recusado.json()).toMatchObject({ codigo: 'LIMITE_DO_PLANO', usados: 25, limite: 25 })
})
