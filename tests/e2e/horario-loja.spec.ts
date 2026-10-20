import { expect, test } from '@playwright/test'
import { abrir, apertar, chamar, entrar, lojaPronta, produto, semBack, API } from './support'

/**
 * Horário de funcionamento: fora dele o cardápio fica no ar, diz quando a loja abre e não
 * aceita pedido (nem pela tela, nem pela API). O horário é a hora local da loja, no fuso que ela
 * escolhe em Empresa (padrão: Brasília).
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

/** Dia da semana de hoje no horário de Brasília (1 = segunda ... 7 = domingo). */
function hojeEmBrasilia(): number {
  const nome = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
  }).format(new Date())
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(nome) + 1
}

test('fora do horário o cardápio avisa quando abre e não aceita pedido; o fuso vem de Empresa', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'horario')
  const produtoId = await produto(request, loja, 'Pão Francês', 1.5)

  // Hoje fechado; amanhã das 08:00 às 18:00.
  const hoje = hojeEmBrasilia()
  const amanha = (hoje % 7) + 1
  await chamar(
    request,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: 'Loja horario',
      whatsapp: '62999990000',
      lojaAberta: true,
      horarios: Array.from({ length: 7 }, (_, i) => ({
        diaSemana: i + 1,
        aberto: i + 1 === amanha,
        abreAs: i + 1 === amanha ? '08:00:00' : undefined,
        fechaAs: i + 1 === amanha ? '18:00:00' : undefined,
      })),
      formasPagamento: [{ tipo: 'dinheiro', ativo: true }],
    },
    loja.token,
  )

  // O cliente vê o cardápio, com o aviso de quando abre.
  await abrir(page, `/${loja.slug}`)
  await expect(page.getByText('Fechado · abre amanhã às 08:00')).toBeVisible()
  await expect(page.getByTestId('loja-fechada')).toContainText('abre amanhã às 08:00')
  await page.getByRole('button', { name: 'Todos' }).click()
  await page
    .locator('button[aria-label^="Adicionar Pão"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(page, `/${loja.slug}/checkout`)
  await expect(page.getByTestId('checkout-loja-fechada')).toContainText('abre amanhã às 08:00')

  // A API recusa também, com o motivo: o bloqueio não depende da tela.
  const sessao = await chamar<{ token: string }>(request, 'POST', `/api/public/${loja.slug}/sessao`)
  const recusado = await request.post(`${API}/api/public/${loja.slug}/pedidos`, {
    headers: { Authorization: `Bearer ${sessao.token}` },
    data: {
      cliente: { nome: 'Fora de Hora', telefone: '62977776666' },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens: [{ produtoId, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
  })
  expect(recusado.status()).toBe(422)
  expect((await recusado.json()).message).toContain('fechada')

  // O lojista troca o fuso em Empresa; o horário continua sendo a hora local da loja.
  await entrar(page, loja.email)
  await abrir(page, '/admin/empresa')
  await expect(page.getByTestId('empresa-fuso')).toHaveValue('America/Sao_Paulo')
  await apertar(page.getByRole('button', { name: 'Editar dados' }))
  await page.getByTestId('empresa-fuso').selectOption('America/Manaus')
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByText('Dados atualizados com sucesso.')).toBeVisible()
  const empresa = await chamar<{ fuso: string }>(
    request,
    'GET',
    '/api/admin/empresa',
    undefined,
    loja.token,
  )
  expect(empresa.fuso).toBe('America/Manaus')
})
