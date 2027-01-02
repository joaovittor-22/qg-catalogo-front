import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  abrir,
  apertar,
  buscar,
  chamar,
  janelasAbertas,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
  type LojaPronta,
} from './support'

/**
 * Conferência por quem recebeu a lista no WhatsApp, sem login: a mensagem vai sem preços e com um
 * link; a pessoa marca o que encontrou (o pedido ou o substituto), informa preços se quiser e volta
 * para a conversa com a resposta pronta. No pedido seguinte do dia, os preços são sugeridos.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

/** A lista que chegou no WhatsApp da loja: texto e link de conferência. */
function lerMensagem(whatsappUrl: string) {
  const texto = new URL(whatsappUrl).searchParams.get('text') ?? ''
  const link = /https?:\/\/\S+\/conferencia\/\S+/.exec(texto)?.[0] ?? ''
  return { texto, caminho: link.replace(/^https?:\/\/[^/]+/, '') }
}

async function pedidoPelaApi(
  api: APIRequestContext,
  loja: LojaPronta,
  itens: Array<Record<string, unknown>>,
) {
  const base = `/api/public/${loja.slug}`
  const { token } = await chamar<{ token: string }>(api, 'POST', `${base}/sessao`)
  return chamar<{ whatsappUrl: string; numero: string; acompanhamentoToken: string }>(
    api,
    'POST',
    `${base}/pedidos`,
    {
      cliente: { nome: 'Rui Cliente', telefone: '5562981115555' },
      tipo: 'retirada',
      formaPagamento: 'dinheiro',
      itens,
    },
    token,
  )
}

/** O WhatsApp não abre de verdade: a página de destino é trocada por uma vazia. */
async function semSairParaOWhatsApp(page: Page) {
  await page.route('https://wa.me/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: '<title>WhatsApp</title>' }),
  )
}

function cartao(page: Page, nome: string) {
  return page.getByRole('group', { name: nome })
}

test('quem recebeu a lista confere sem login, responde no WhatsApp e reaproveita os preços', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(150_000)
  const loja = await lojaPronta(request, 'conferir')
  const arroz = await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  const integral = await produto(request, loja, 'Arroz integral 1kg', 12)
  await produto(request, loja, 'Café 500g', 19)
  await produto(request, loja, 'Sabão Líquido 1L', 15)

  // O cliente faz o pedido pela tela e escolhe o substituto do arroz.
  await semAbrirJanelas(page)
  await abrir(page, `/${loja.slug}`)
  // A busca não liga para acento.
  const busca = page.getByPlaceholder('O que você procura hoje?')
  const cartoes = page.getByRole('button', { name: /^Ver detalhes de/ })
  await buscar(page, 'sabao liquido')
  await expect(page.getByRole('heading', { name: 'Busca por “sabao liquido”' })).toBeVisible()
  await expect(cartoes).toHaveCount(1)
  await expect(page.getByText('Sabão Líquido 1L').first()).toBeVisible()
  await busca.fill('')
  await expect(cartoes).toHaveCount(4)
  for (const nome of ['Arroz Tipo', 'Café', 'Sabão'])
    await page
      .locator(`button[aria-label^="Adicionar ${nome}"] >> visible=true`)
      .first()
      .dispatchEvent('click')
  await abrir(page, `/${loja.slug}/checkout`)
  await page.getByLabel('Nome').fill('Juliana Cliente')
  await page.getByLabel('Telefone').fill('62981112222')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Dinheiro', { exact: true }).click()
  await apertar(page.getByRole('button', { name: 'Continuar' }))
  await expect(page.getByRole('heading', { name: 'Se algum item faltar' })).toBeVisible()
  const falta = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: /Arroz Tipo 1 5kg/ }) })
  await falta.getByText('Substituir por', { exact: true }).click()
  // Sem digitar, sugere os mais parecidos; a busca não liga para acento nem para a ordem.
  const substitutos = falta.getByRole('list', { name: 'Produtos para substituir' })
  await expect(substitutos.getByRole('button').first()).toContainText('Arroz integral 1kg')
  const buscaSubstituto = falta.getByLabel('Buscar substituto')
  await buscaSubstituto.fill('liquido sabao')
  await expect(substitutos.getByRole('button')).toHaveCount(1)
  await expect(substitutos.getByRole('button')).toContainText('Sabão Líquido 1L')
  await buscaSubstituto.fill('produto que não existe')
  await falta.getByRole('button', { name: 'Aceitar similar de qualquer marca' }).click()
  await expect(falta.getByLabel('Produto similar, de qualquer marca')).toBeChecked()
  await falta.getByText('Substituir por', { exact: true }).click()
  await falta.getByLabel('Buscar substituto').fill('integral')
  await substitutos.getByRole('button', { name: /Arroz integral 1kg/ }).click()
  await expect(falta.getByTestId('substituto-escolhido')).toContainText('Arroz integral 1kg')
  await expect(falta.getByTestId('substituto-escolhido')).toContainText('a menos')
  const faltaCafe = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: /Café 500g/ }) })
  await faltaCafe.getByText('Retirar da lista').click()
  await page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: /Sabão Líquido 1L/ }) })
    .getByText('Produto similar, de qualquer marca')
    .click()
  await apertar(page.getByRole('button', { name: 'Revisar pedido' }))
  await apertar(page.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))

  // A lista vai sem o preço estimado e com o link para conferir.
  const recebida = lerMensagem((await janelasAbertas(page))[0] ?? '')
  expect(recebida.texto).toContain('1x Arroz Tipo 1 5kg')
  expect(recebida.texto).toContain('Se faltar: substituir por Arroz integral 1kg')
  expect(recebida.texto).toContain('Se faltar: trocar por produto similar, de qualquer marca')
  expect(recebida.texto).not.toMatch(/R\$|Subtotal|Total/)
  expect(recebida.caminho).toMatch(new RegExp(`^/${loja.slug}/conferencia/[A-Z0-9]{6}\\?c=`))

  // Outro aparelho, sem conta nenhuma: abre, marca e responde.
  const aparelho = await browser.newContext()
  const conferente = await aparelho.newPage()
  await semSairParaOWhatsApp(conferente)
  await abrir(conferente, recebida.caminho)
  await expect(conferente.getByText('0 de 3 conferidos')).toBeVisible()
  await expect(conferente.getByText('Juliana Cliente')).toBeVisible()
  // O café não tem segunda opção: só dá para encontrar ou não encontrar.
  await expect(cartao(conferente, '1× Café 500g').getByRole('radio')).toHaveCount(2)
  await expect(cartao(conferente, '1× Arroz Tipo 1 5kg').getByRole('radio')).toHaveCount(3)

  const responder = conferente.getByRole('button', { name: 'Responder no WhatsApp' })
  await apertar(responder)
  await expect(conferente.getByText('Falta marcar 3 itens.')).toBeVisible()

  await cartao(conferente, '1× Arroz Tipo 1 5kg').getByText('Encontrado o substituto').click()
  await conferente.getByLabel('Preço de cada (opcional)').fill('1350')
  await cartao(conferente, '1× Café 500g').getByText('Não encontrado').click()
  await cartao(conferente, '1× Sabão Líquido 1L').getByText('Encontrado um similar').click()
  await expect(conferente.getByTestId('conferencia-total')).toContainText('13,50')

  // O nome do mercado abre a loja; sair e voltar não perde o que já foi marcado.
  await apertar(conferente.locator(`header a[href="/${loja.slug}"]`))
  await expect(conferente).toHaveURL(new RegExp(`/${loja.slug}$`))
  await expect(conferente.getByPlaceholder('O que você procura hoje?')).toBeVisible()
  await abrir(conferente, recebida.caminho)
  await expect(conferente.getByText('3 de 3 conferidos')).toBeVisible()
  await expect(conferente.getByLabel('Preço de cada (opcional)').first()).toHaveValue(/13,50/)

  await apertar(responder)
  await conferente.waitForURL('https://wa.me/**')
  const resposta = new URL(conferente.url())
  expect(resposta.pathname).toBe('/5562981112222')
  const texto = resposta.searchParams.get('text') ?? ''
  expect(texto).toContain('1x Arroz Tipo 1 5kg -> Arroz integral 1kg — R$ 13,50')
  expect(texto).toContain('*Não encontrados (não incluídos no total)*\n• 1x Café 500g')
  expect(texto).toContain('*Trocados por produto similar*\n• 1x Sabão Líquido 1L')
  expect(texto).toContain('*Total dos itens com preco: R$ 13,50*')

  // Próximo pedido do dia no mesmo aparelho: o preço informado é sugerido.
  const segundo = lerMensagem(
    (
      await pedidoPelaApi(request, loja, [
        { produtoId: integral, qtd: 2, preferenciaFalta: 'reembolsar' },
        { produtoId: arroz, qtd: 1, preferenciaFalta: 'reembolsar' },
      ])
    ).whatsappUrl,
  )
  await abrir(conferente, segundo.caminho)
  await apertar(conferente.getByRole('button', { name: 'Marcar os demais como encontrados' }))
  const sugestoes = conferente.getByRole('button', { name: /^Usar R\$/ })
  await expect(sugestoes).toHaveCount(1)
  await apertar(sugestoes)
  await expect(conferente.getByTestId('conferencia-total')).toContainText('27,00')
  await expect(conferente.getByText('Total dos itens com preço')).toBeVisible()

  // Outro aparelho não vê os preços informados neste.
  const outro = await browser.newContext()
  const paginaDoOutro = await outro.newPage()
  await abrir(paginaDoOutro, segundo.caminho)
  await apertar(paginaDoOutro.getByRole('button', { name: 'Marcar os demais como encontrados' }))
  await expect(paginaDoOutro.getByText('2 de 2 conferidos')).toBeVisible()
  await expect(paginaDoOutro.getByRole('button', { name: /^Usar R\$/ })).toHaveCount(0)
  await outro.close()
  await aparelho.close()
})

test('o link de conferência só abre com a chave certa e não mexe no pedido da loja', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'chave')
  const arroz = await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  const pedido = await pedidoPelaApi(request, loja, [
    { produtoId: arroz, qtd: 1, preferenciaFalta: 'reembolsar' },
  ])
  const { caminho } = lerMensagem(pedido.whatsappUrl)

  // Sem a chave, ou com a do acompanhamento do cliente, o pedido não abre.
  for (const errado of ['', `?c=${pedido.acompanhamentoToken}`]) {
    await abrir(page, caminho.replace(/\?.*/, errado))
    await expect(page.getByText('Não foi possível abrir o pedido')).toBeVisible()
    await expect(page.getByText('Arroz Tipo 1 5kg')).toHaveCount(0)
  }

  await semSairParaOWhatsApp(page)
  await abrir(page, caminho)
  await cartao(page, '1× Arroz Tipo 1 5kg').getByText('Encontrado', { exact: true }).click()
  await page.getByLabel('Preço de cada (opcional)').fill('1')
  await apertar(page.getByRole('button', { name: 'Responder no WhatsApp' }))
  await page.waitForURL('https://wa.me/**')

  const noPainel = await chamar<{ subtotal: number; confirmado: boolean }>(
    request,
    'GET',
    `/api/admin/pedidos/pendentes/${pedido.numero}`,
    undefined,
    loja.token,
  )
  expect(noPainel.subtotal).toBe(25)
  expect(noPainel.confirmado).toBe(false)
})
