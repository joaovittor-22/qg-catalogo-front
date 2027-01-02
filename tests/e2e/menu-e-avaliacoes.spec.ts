import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  lojaPronta,
  produto,
  semBack,
  tornarPublica,
  type LojaPronta,
} from './support'

/** Menu da loja, e a avaliação que só quem comprou pode dar, pelo link da conclusão. */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

interface Pedido {
  id: number
  numero: string
  acompanhamentoToken: string
}

async function pedido(api: APIRequestContext, loja: LojaPronta, item: number): Promise<Pedido> {
  const { token } = await chamar<{ token: string }>(api, 'POST', `/api/public/${loja.slug}/sessao`)
  return chamar<Pedido>(
    api,
    'POST',
    `/api/public/${loja.slug}/pedidos`,
    {
      cliente: { nome: 'Marina Teixeira', telefone: '62981112222' },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens: [{ produtoId: item, qtd: 1, preferenciaFalta: 'reembolsar' }],
    },
    token,
  )
}

const menu = (page: Page) => page.getByRole('dialog')

test('loja que vende: perfil, pagamentos, avaliações, horários, compartilhar e favoritos', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'menu')
  await produto(request, loja, 'Café 500g', 15)
  // Sem o compartilhar do sistema, o link vai para a área de transferência.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => Object.assign(window, { __copiado: text }),
      },
      configurable: true,
    })
  })
  await abrir(page, `/${loja.slug}`)
  await expect(page.getByTestId('nota-da-loja')).toHaveCount(0)
  await page.getByTestId('menu-da-loja').click()

  await menu(page).getByRole('button', { name: 'Perfil da loja' }).click()
  await expect(menu(page).getByRole('heading', { name: 'Perfil da loja' })).toBeFocused()
  await expect(menu(page).getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
    'href',
    'https://wa.me/5562999990000',
  )
  const voltar = menu(page).getByRole('button', { name: 'Voltar às opções' })
  await voltar.click()

  await menu(page).getByRole('button', { name: 'Formas de pagamento' }).click()
  await expect(menu(page).getByRole('listitem').filter({ hasText: 'Dinheiro' })).toBeVisible()
  await voltar.click()

  await menu(page).getByRole('button', { name: 'Avaliações' }).click()
  await expect(menu(page).getByText('Ninguém avaliou esta loja ainda.')).toBeVisible()
  await voltar.click()

  await menu(page).getByRole('button', { name: 'Horários' }).click()
  await expect(menu(page).getByText('00:00 às 23:59')).toHaveCount(7)
  await expect(menu(page).getByText('(hoje)')).toHaveCount(1)
  await voltar.click()

  await menu(page).getByRole('button', { name: 'Compartilhar' }).click()
  await expect(menu(page).getByText('Link da loja copiado.')).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { __copiado: string }).__copiado)).toMatch(
    new RegExp(`/${loja.slug}$`),
  )

  await menu(page).getByRole('button', { name: 'Salvar nos favoritos' }).click()
  await expect(menu(page).getByRole('button', { name: 'Salva nos favoritos' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await menu(page).getByRole('button', { name: 'Cancelar' }).click()
  await expect(menu(page)).toHaveCount(0)

  await abrir(page, '/favoritas')
  await expect(page.getByRole('link', { name: 'Loja menu' })).toHaveAttribute(
    'href',
    `/${loja.slug}`,
  )
  await page.getByRole('button', { name: 'Tirar Loja menu dos favoritos' }).click()
  await expect(page.getByText('Nenhuma loja salva')).toBeVisible()
})

test('loja pública: sem pagamentos, avaliações nem horários', async ({ page, request }) => {
  const loja = await lojaPronta(request, 'menu-pub')
  await produto(request, loja, 'Café 500g', 15)
  await tornarPublica(request, loja)
  await abrir(page, `/${loja.slug}`)
  await page.getByTestId('menu-da-loja').click()
  await expect(menu(page).getByRole('listitem')).toHaveText([
    'Perfil da loja',
    'Listas salvas',
    'Compartilhar',
    'Salvar nos favoritos',
  ])
  await menu(page).getByRole('button', { name: 'Perfil da loja' }).click()
  await expect(menu(page).getByTestId('aviso-loja-referencia')).toBeVisible()
  await expect(menu(page).getByText('Retirada no local')).toHaveCount(0)
})

test('o menu leva às listas salvas, e a seta volta para de onde a pessoa veio', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'menu-listas')
  await produto(request, loja, 'Café 500g', 15)
  await abrir(page, `/${loja.slug}`)
  await page.getByTestId('menu-da-loja').click()
  await menu(page).getByRole('link', { name: 'Listas salvas' }).click()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/listas$`))
  await expect(page.getByRole('heading', { name: 'Listas salvas' })).toBeVisible()
  await expect(menu(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Importar CSV' })).toBeVisible()
  await page.getByRole('link', { name: 'Voltar à loja' }).click()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}$`))

  await abrir(page, `/${loja.slug}/carrinho`)
  await page.getByRole('link', { name: 'Listas salvas' }).click()
  await page.getByRole('link', { name: 'Voltar ao carrinho' }).click()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/carrinho$`))
})

test('só o pedido confirmado e concluído recebe o link, e a nota aparece na loja', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(150_000)
  const loja = await lojaPronta(request, 'avalia')
  const cafe = await produto(request, loja, 'Café 500g', 15)
  const feito = await pedido(request, loja, cafe)
  const paginaDoPedido = `/${loja.slug}/pedido/${feito.numero}?t=${feito.acompanhamentoToken}`

  const aparelho = await browser.newContext()
  const cliente = await aparelho.newPage()
  await abrir(cliente, paginaDoPedido)
  await expect(cliente.getByRole('heading', { name: 'Aguardando a loja confirmar' })).toBeVisible()
  await expect(cliente.getByTestId('convite-avaliar')).toHaveCount(0)

  await chamar(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: feito.numero },
    loja.token,
  )
  for (const status of ['em_separacao', 'saiu_para_entrega'])
    await chamar(request, 'PATCH', `/api/admin/pedidos/${feito.id}/status`, { status }, loja.token)

  await entrar(page, loja.email)
  await abrir(page, `/admin/pedidos/${feito.id}`)
  await expect(page.getByTestId('avaliacao-do-pedido')).toHaveCount(0)
  await apertar(page.getByRole('button', { name: 'Concluir pedido' }))
  const enviar = page.getByRole('link', { name: 'Enviar link de avaliação' })
  await expect(enviar).toHaveAttribute('href', /^https:\/\/wa\.me\/5562981112222\?text=/)
  const mensagem = new URL((await enviar.getAttribute('href')) ?? '').searchParams.get('text')
  expect(mensagem).toContain(`/${loja.slug}/pedido/${feito.numero}/avaliar?a=`)

  // O cliente avalia pela página do pedido.
  await abrir(cliente, paginaDoPedido)
  await cliente.getByRole('link', { name: 'Avaliar a compra' }).click()
  await expect(cliente.getByRole('heading', { name: /Como foi a compra em/ })).toBeVisible()
  await apertar(cliente.getByRole('button', { name: 'Enviar avaliação' }))
  await expect(cliente.getByText('Escolha de 1 a 5 estrelas.')).toBeVisible()
  const estrelas = cliente.getByRole('radio')
  await estrelas.first().focus()
  await estrelas.first().press('Space')
  for (let passo = 0; passo < 3; passo++) await cliente.keyboard.press('ArrowRight')
  await expect(cliente.getByRole('radio', { name: '4 estrelas: Boa' })).toBeChecked()
  await cliente.getByLabel('Comentário').fill('Chegou rápido <img src=x onerror=alert(1)>')
  await apertar(cliente.getByRole('button', { name: 'Enviar avaliação' }))
  await expect(cliente.getByTestId('avaliado')).toContainText('Obrigado pela avaliação!')
  // O mesmo link não avalia de novo: mostra a nota dada.
  await cliente.reload({ waitUntil: 'networkidle' })
  await expect(cliente.getByTestId('avaliado')).toBeVisible()

  await abrir(cliente, `/${loja.slug}`)
  await expect(cliente.getByTestId('nota-da-loja')).toContainText('4,0')
  await cliente.getByTestId('nota-da-loja').click()
  const avaliacao = menu(cliente).getByTestId('avaliacao')
  await expect(avaliacao).toContainText('Marina')
  await expect(avaliacao).not.toContainText('Teixeira')
  // O texto do cliente é texto, nunca HTML.
  await expect(avaliacao).toContainText('<img src=x')
  await expect(avaliacao.locator('img')).toHaveCount(0)
  await expect(menu(cliente).getByRole('button', { name: 'Voltar às opções' })).toHaveCount(0)

  // A loja oculta o texto; a nota fica.
  await abrir(page, '/admin/avaliacoes')
  await expect(page.getByTestId('avaliacao')).toContainText(`Pedido #${feito.numero}`)
  await apertar(page.getByRole('button', { name: 'Ocultar comentário' }))
  await expect(page.getByText('Oculto na loja')).toBeVisible()
  await abrir(cliente, `/${loja.slug}`)
  await cliente.getByTestId('nota-da-loja').click()
  await expect(menu(cliente).getByTestId('avaliacao')).toContainText('Marina')
  await expect(menu(cliente).getByTestId('avaliacao')).not.toContainText('Chegou rápido')

  // Desligar esconde tudo da loja; religar traz o histórico de volta.
  const chave = page.getByRole('switch', { name: 'Receber avaliações' })
  await apertar(chave)
  await expect(page.getByText('O histórico está guardado')).toBeVisible()
  await expect(page.getByTestId('avaliacao')).toHaveCount(1)
  await abrir(cliente, `/${loja.slug}`)
  await expect(cliente.getByTestId('nota-da-loja')).toHaveCount(0)
  await cliente.getByTestId('menu-da-loja').click()
  await expect(menu(cliente).getByRole('button', { name: 'Horários' })).toBeVisible()
  await expect(menu(cliente).getByRole('button', { name: 'Avaliações' })).toHaveCount(0)
  await apertar(chave)
  await expect(page.getByText('O histórico está guardado')).toHaveCount(0)
  await abrir(cliente, `/${loja.slug}`)
  await expect(cliente.getByTestId('nota-da-loja')).toContainText('4,0')
  await aparelho.close()
})

test('link de avaliar com a chave errada ou sem ela não abre', async ({ page, request }) => {
  const loja = await lojaPronta(request, 'chave')
  const feito = await pedido(request, loja, await produto(request, loja, 'Café 500g', 15))
  for (const chave of ['', `?a=${feito.acompanhamentoToken}`, '?a=%3Cscript%3E']) {
    await abrir(page, `/${loja.slug}/pedido/${feito.numero}/avaliar${chave}`)
    await expect(page.getByText('Não deu para abrir a avaliação')).toBeVisible()
  }
})
