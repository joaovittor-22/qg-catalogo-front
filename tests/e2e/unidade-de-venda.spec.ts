import { expect, test, type Locator } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  janelasAbertas,
  lojaPronta,
  produto,
  salvarConferencia,
  semAbrirJanelas,
  semBack,
} from './support'

/**
 * Produto por quilo: o lojista diz a que se refere o preço e quanto entra por toque; a sacola, a
 * revisão, a conferência pelo link e o painel calculam pelo preço cadastrado.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const texto = (url = '') => new URL(url).searchParams.get('text') ?? ''

/** Escolhe pelo teclado: no celular a lista abre por cima do que está em volta. */
async function escolher(campo: Locator, opcao: string) {
  await campo.click()
  await campo.page().getByRole('option', { name: opcao, exact: true }).click()
}

test('produto por quilo: do cadastro à conferência, tudo sai do preço do kg', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(150_000)
  const loja = await lojaPronta(request, 'quilo')
  const banana = await produto(request, loja, 'Banana Prata', 8.99)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)

  // Lojista: o preço passa a ser do quilo, de 500 em 500 g.
  await entrar(page, loja.email)
  await abrir(page, `/admin/produtos/${banana}`)
  const unidade = page.getByRole('combobox', { name: /O preço é por/ })
  await expect(unidade).toContainText('Unidade')
  await expect(page.getByLabel(/Entra por vez/)).toHaveCount(0)
  await escolher(unidade, 'Quilo (kg)')
  const passo = page.getByLabel('Entra por vez (g)')
  await expect(passo).toHaveValue('500')
  await expect(page.getByText(/de 500 g em 500 g: R\$\s4,50 por vez/)).toBeVisible()
  await passo.fill('0')
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page.getByText('Informe um número inteiro de 1 a 50.000.')).toBeVisible()
  await passo.fill('500')
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page.getByText('Produto atualizado.')).toBeVisible()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(unidade).toContainText('Quilo (kg)')
  await abrir(page, '/admin/produtos')
  await expect(page.getByText(/R\$\s8,99\/kg/)).toBeVisible()

  // Cliente: outro aparelho, sem conta. Três toques são 1,5 kg.
  const aparelho = await browser.newContext()
  const cliente = await aparelho.newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  const cartao = cliente
    .getByRole('article')
    .filter({ has: cliente.getByRole('heading', { name: 'Banana Prata' }) })
    .first()
  await expect(cartao).toContainText(/R\$\s8,99\/kg/)
  await expect(cartao.getByTestId('por-vez')).toHaveText('500 g por vez')
  await cartao.getByRole('button', { name: 'Adicionar Banana Prata' }).dispatchEvent('click')
  await cliente.getByRole('button', { name: 'Ver detalhes de Banana Prata' }).click()
  const detalhe = cliente.locator('.product-configurator')
  await expect(detalhe).toContainText('Você escolhe de 500 g em 500 g.')
  await detalhe.getByRole('button', { name: 'Aumentar quantidade' }).click()
  await expect(detalhe.locator('output')).toHaveText('1 kg')
  await expect(detalhe.getByRole('button', { name: /Adicionar · R\$\s8,99/ })).toBeVisible()
  await detalhe.getByRole('button', { name: /Adicionar ·/ }).click()
  await cliente
    .locator('button[aria-label^="Adicionar Arroz"] >> visible=true')
    .first()
    .dispatchEvent('click')

  await abrir(cliente, `/${loja.slug}/carrinho`)
  const linha = cliente.getByRole('article').filter({ hasText: 'Banana Prata' })
  await expect(linha.locator('output')).toHaveText('1,5 kg')
  // 1,5 × 8,99 = 13,485: arredonda o total, não cada meio quilo.
  await expect(linha).toContainText(/R\$\s13,49/)

  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Juliana Cliente')
  await cliente.getByLabel('Telefone').fill('62981112222')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText('Dinheiro', { exact: true }).click()
  await apertar(cliente.getByRole('button', { name: 'Continuar' }))
  await expect(cliente.getByRole('heading', { name: '1,5 kg de Banana Prata' })).toBeVisible()
  await apertar(cliente.getByRole('button', { name: 'Revisar pedido' }))
  await expect(cliente.getByText('1,5 kg de Banana Prata')).toBeVisible()
  await expect(cliente.getByText(/R\$\s13,49/)).toBeVisible()
  await expect(cliente.getByText(/R\$\s38,49/).first()).toBeVisible()
  await apertar(cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }))
  await expect(cliente).toHaveURL(new RegExp(`/${loja.slug}/pedido/[A-Z0-9]{6}`))
  await expect(cliente.getByText('1,5 kg de Banana Prata')).toBeVisible()
  const mensagem = texto((await janelasAbertas(cliente))[0])
  expect(mensagem).toContain('• 1,5 kg de Banana Prata')
  expect(mensagem).toContain('• 1x Arroz Tipo 1 5kg')

  // Quem recebeu a lista digita o preço do quilo, e a resposta traz o valor do peso pedido.
  const conferencia = /\/[\w-]+\/conferencia\/([A-Z0-9]{6})\?c=[\w-]+/.exec(mensagem)
  await aparelho.route('https://wa.me/**', (rota) =>
    rota.fulfill({ contentType: 'text/html', body: 'ok' }),
  )
  const atendente = await aparelho.newPage()
  await abrir(atendente, conferencia?.[0] ?? '')
  const item = atendente.locator('[data-item]').filter({ hasText: '1,5 kg de Banana Prata' })
  await item.getByText('Encontrado', { exact: true }).click()
  await item.getByLabel('Preço do kg (opcional)').fill('799')
  await atendente
    .locator('[data-item]')
    .filter({ hasText: 'Arroz' })
    .getByText('Não encontrado')
    .click()
  await expect(atendente.getByText(/R\$\s11,99/)).toBeVisible()
  await apertar(atendente.getByRole('button', { name: 'Responder no WhatsApp' }))
  await atendente.waitForURL('https://wa.me/**')
  expect(texto(atendente.url())).toMatch(/1,5 kg de Banana Prata — R\$\s?11,99 \(R\$\s?7,99 o kg\)/)
  await aparelho.close()

  // Painel: o pedido traz o peso e o valor do pedido, e a conferência fecha a conta.
  const pedido = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/pedidos/confirmar',
    { numero: conferencia?.[1] },
    loja.token,
  )
  await abrir(page, `/admin/pedidos/${pedido.id}`)
  await expect(page.getByText('1,5 kg de Banana Prata')).toBeVisible()
  await expect(page.getByText(/R\$\s13,49/).first()).toBeVisible()
  for (const botao of await page.getByRole('button', { name: 'Encontrado' }).all())
    await apertar(botao)
  await salvarConferencia(page)
  await expect(page.getByText(/R\$\s38,49/).first()).toBeVisible()
})
