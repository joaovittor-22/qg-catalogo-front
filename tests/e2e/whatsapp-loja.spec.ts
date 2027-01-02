import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  janelasAbertas,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
  tornarPublica,
  type LojaPronta,
} from './support'

/**
 * Quem recebe o pedido. Loja privada vende: a tela não pede número e a lista vai para o WhatsApp
 * cadastrado; sem ele, o pedido não sai. Loja pública só ajuda no pedido: o campo começa em branco e
 * o cliente digita o número, que vale também no link do acompanhamento, e os preços estimados não vão no
 * pedido. O WhatsApp não abre de verdade: o teste só captura o link.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const criarPedido = (page: Page) =>
  page.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' })

/** Do cardápio até a revisão (passo 3): retirada, dinheiro. */
async function ateARevisao(page: Page, slug: string) {
  await abrir(page, `/${slug}`)
  await page
    .locator('button[aria-label^="Adicionar Arroz"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(page, `/${slug}/checkout`)
  await page.getByLabel('Nome').fill('Bia Cliente')
  await page.getByLabel('Telefone').fill('62981117777')
  await page.getByText('Retirada', { exact: true }).click()
  await page.getByText('Dinheiro', { exact: true }).click()
  for (let passo = 0; passo < 3 && !(await criarPedido(page).isVisible()); passo++) {
    await apertar(page.getByRole('button', { name: /^(Continuar|Revisar pedido)$/ }).first())
    await page.waitForTimeout(400)
  }
  await expect(page.getByRole('heading', { name: 'Revise seu pedido' })).toBeVisible()
}

test('loja pública: o WhatsApp começa em branco e a lista vai para o número digitado', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'zap')
  await tornarPublica(request, loja)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await semAbrirJanelas(page)
  await ateARevisao(page, loja.slug)

  // Mesmo com um WhatsApp no cadastro, a tela não sugere número.
  const campo = page.getByLabel('WhatsApp da loja')
  await expect(campo).toHaveValue('')
  await expect(page.getByText('Digite o WhatsApp da loja, com DDD')).toBeVisible()

  // Sem número, nada é enviado e o campo avisa.
  await apertar(criarPedido(page))
  await expect(page.getByText('Informe o WhatsApp da loja para enviar o pedido.')).toBeVisible()
  await expect(campo).toBeFocused()
  expect(await janelasAbertas(page)).toHaveLength(0)

  // Número incompleto também não.
  await campo.fill('9888')
  await apertar(criarPedido(page))
  await expect(page.getByText('Informe o WhatsApp da loja com DDD.')).toBeVisible()
  expect(await janelasAbertas(page)).toHaveLength(0)

  // O cliente digita o número que a loja passou: a lista vai para ele.
  await campo.fill('62988887777')
  await expect(campo).toHaveValue('+55 (62) 98888-7777')
  await apertar(criarPedido(page))
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  const numero = new URL(page.url()).pathname.split('/').pop() ?? ''
  const abertas = await janelasAbertas(page)
  expect(abertas).toHaveLength(1)
  expect(abertas[0]).toContain('https://wa.me/5562988887777?text=')
  // A lista vai pronta na mensagem (a API codifica o espaço como "+").
  const mensagem = new URL(abertas[0] ?? '').searchParams.get('text') ?? ''
  expect(mensagem).toContain(numero)
  expect(mensagem).toContain('1x Arroz Tipo 1 5kg')
  // Quem recebe a lista é de fora: sem link do painel, só o de conferência.
  expect(mensagem).not.toMatch(/painel|\/p\//)
  expect(mensagem).toContain(`/${loja.slug}/conferencia/${numero}`)
  expect(mensagem).toContain('Se faltar: retirar da lista')
  // Quem recebe é outra loja: o nome desta não vai. E o convite é só do pedido copiado.
  expect(mensagem).not.toContain('Loja:')
  expect(mensagem).not.toContain('Conheça o')

  // O acompanhamento reabre a mensagem para o mesmo número.
  await expect(page.getByRole('link', { name: 'Enviar pelo WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/5562988887777\?text=/,
  )

  // O preço estimado não vai no pedido: nem na mensagem, nem na página.
  expect(mensagem).not.toContain('R$')
  await expect(page.getByTestId('pedido-sem-precos')).toBeVisible()
  await expect(page.getByText('25,00')).toHaveCount(0)
  await expect(page.getByText('Total', { exact: true })).toHaveCount(0)
})

/** Troca a área de transferência: guarda o que foi copiado, ou recusa como alguns navegadores. */
async function observarCopia(page: Page, { recusar = false } = {}) {
  await page.addInitScript((recusar) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (texto: string) => {
          if (recusar) throw new DOMException('Bloqueado', 'NotAllowedError')
          Object.assign(window, { __copiado: texto })
        },
      },
      configurable: true,
    })
  }, recusar)
}
const copiado = (page: Page) =>
  page.evaluate(() => (window as unknown as { __copiado?: string }).__copiado ?? '')

test('loja pública: copiar leva os dados e os produtos, sem criar pedido nem pedir o número da loja', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'copia')
  await tornarPublica(request, loja)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await apagarWhatsapp(request, loja)
  await semAbrirJanelas(page)
  await observarCopia(page)
  const criados: string[] = []
  page.on('request', (pedido) => {
    if (pedido.method() !== 'GET' && /\/orders?(\/|$|\?)/.test(pedido.url()))
      criados.push(pedido.url())
  })
  await ateARevisao(page, loja.slug)

  // O WhatsApp da loja fica em branco: para copiar, ele não faz falta.
  await expect(page.getByLabel('WhatsApp da loja')).toHaveValue('')
  await apertar(page.getByRole('button', { name: 'Copiar pedido' }))
  const aviso = page.getByText('Pedido copiado para área de transferência')
  await expect(aviso).toBeVisible()
  const texto = await copiado(page)
  expect(texto).toContain('Cliente: Bia Cliente\nTelefone: +55 (62) 98111-7777\nTipo: Retirada')
  expect(texto).toContain('• 1× Arroz Tipo 1 5kg\n   Se faltar: retirar da lista')
  expect(texto).toContain('Pagamento: Dinheiro')
  expect(texto).toMatch(/\n\n> Conheça o Pediu Mercado e simplifique seus pedidos: https?:\/\/\S+$/)
  expect(texto).not.toMatch(/Loja:|R\$|[Nn]úmero|conferencia|\/pedido\//)

  await expect(aviso).toBeHidden()

  // Nada foi salvo nem enviado, e a sacola continua para quem quiser mandar pelo WhatsApp.
  expect(criados).toHaveLength(0)
  expect(await janelasAbertas(page)).toHaveLength(0)
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/checkout`))
  await expect(criarPedido(page)).toBeEnabled()
})

test('loja pública: com a cópia bloqueada pelo navegador, o texto aparece para copiar à mão', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'copiamao')
  await tornarPublica(request, loja)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await observarCopia(page, { recusar: true })
  await ateARevisao(page, loja.slug)
  await apertar(page.getByRole('button', { name: 'Copiar pedido' }))
  await expect(page.getByText('O navegador não deixou copiar.')).toBeVisible()
  await expect(page.getByLabel('Texto do pedido')).toHaveValue(/Arroz Tipo 1 5kg/)
})

/** A loja apaga o WhatsApp do cadastro. */
async function apagarWhatsapp(api: APIRequestContext, loja: LojaPronta) {
  await chamar(
    api,
    'PUT',
    '/api/admin/empresa',
    {
      nomeFantasia: 'Loja sem zap',
      whatsapp: '',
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
    loja.token,
  )
}

test('loja pública sem WhatsApp cadastrado: o cliente digita o número para enviar a lista', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'semzap')
  await tornarPublica(request, loja)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await apagarWhatsapp(request, loja)
  await semAbrirJanelas(page)
  await ateARevisao(page, loja.slug)

  const campo = page.getByLabel('WhatsApp da loja')
  await expect(campo).toHaveValue('')
  await expect(page.getByText('Digite o WhatsApp da loja, com DDD')).toBeVisible()
  await campo.fill('62933334444')
  await apertar(criarPedido(page))
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  expect((await janelasAbertas(page))[0]).toContain('https://wa.me/5562933334444?text=')
})

test('loja privada não pede número: a lista vai para o WhatsApp cadastrado, com os preços na página', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'vende')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await semAbrirJanelas(page)
  await ateARevisao(page, loja.slug)

  await expect(page.getByTestId('checkout-loja-recebe')).toContainText('Loja vende')
  await expect(page.getByLabel('WhatsApp da loja')).toHaveCount(0)
  await expect(page.getByTestId('copiar-pedido')).toHaveCount(0)
  await apertar(criarPedido(page))
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  const [aberta = ''] = await janelasAbertas(page)
  expect(aberta).toContain('https://wa.me/5562999990000?text=')
  expect(new URL(aberta).searchParams.get('text')).toContain('\nLoja: Loja vende\n')
  await expect(page.getByText('25,00').first()).toBeVisible()
  await expect(page.getByTestId('pedido-sem-precos')).toHaveCount(0)
})

test('loja privada sem WhatsApp cadastrado: avisa e não deixa criar o pedido', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000)
  const loja = await lojaPronta(request, 'vendesemzap')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  await apagarWhatsapp(request, loja)
  await abrir(page, `/${loja.slug}`)
  await page
    .locator('button[aria-label^="Adicionar Arroz"] >> visible=true')
    .first()
    .dispatchEvent('click')
  await abrir(page, `/${loja.slug}/checkout`)
  await expect(page.getByTestId('loja-sem-whatsapp')).toContainText('ainda não cadastrou')
  await expect(page.getByLabel('WhatsApp da loja')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeDisabled()
})
