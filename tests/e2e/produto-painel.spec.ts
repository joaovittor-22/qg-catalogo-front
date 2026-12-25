import { expect, test } from '@playwright/test'
import { abrir, apertar, chamar, entrar, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('o nome do produto aparece uma vez, embaixo da foto, e o botão de fechar fica livre', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'painel')
  const nomes = [
    'Pão',
    'Biscoito Recheado Sabor Chocolate com Baunilha Tamanho Família Leve Mais Pague Menos 360g',
    `Supercalifragilístico${'espialidoso'.repeat(5)} 1kg`,
  ]
  for (const nome of nomes) await produto(request, loja, nome, 9)

  // Tela baixa: o painel rola, e o botão continua à mão.
  await page.setViewportSize({ width: 340, height: 480 })
  await abrir(page, `/${loja.slug}`)
  for (const nome of nomes) {
    await page.getByRole('button', { name: `Ver detalhes de ${nome}` }).click()
    const painel = page.getByRole('dialog')
    const fechar = painel.getByRole('button', { name: 'Fechar' })
    const titulo = painel.getByRole('heading', { name: nome })
    await expect(titulo).toHaveCount(1)
    await expect(titulo).toBeVisible()
    // O painel abre crescendo: só mede depois que ele para.
    await expect
      .poll(async () => (await fechar.boundingBox())?.width ?? 0)
      .toBeGreaterThanOrEqual(44)
    const botao = await fechar.boundingBox()
    expect((await titulo.boundingBox())?.y ?? 0).toBeGreaterThanOrEqual(
      (botao?.y ?? 0) + (botao?.height ?? 0),
    )

    await painel.evaluate((elemento) => elemento.scrollTo(0, elemento.scrollHeight))
    await expect(fechar).toBeInViewport({ ratio: 1 })
    // O clique de verdade falha se algo estiver por cima do botão.
    await fechar.click()
    await expect(painel).toHaveCount(0)
  }
})

test('a observação só aparece no que a loja prepara, corta ou pesa, e o admin pode mudar', async ({
  page,
  request,
  browser,
}) => {
  const loja = await lojaPronta(request, 'observacao')
  const padaria = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Padaria', ordem: 2, ativo: true },
    loja.token,
  )
  const daPadaria = { ...loja, categoriaId: padaria.id }
  const pao = await produto(request, daPadaria, 'Pão Francês', 1)
  const biscoito = await produto(request, loja, 'Biscoito Recheado 130g', 4)

  const aparelho = await browser.newContext()
  const cliente = await aparelho.newPage()
  const campo = cliente.getByLabel(/Alguma observação/)
  const ver = async (id: number, nome: string) => {
    await abrir(cliente, `/${loja.slug}/produto/${id}`)
    await expect(cliente.getByRole('heading', { name: nome })).toBeVisible()
  }
  await ver(pao, 'Pão Francês')
  await campo.fill('Bem assados')
  await cliente.getByRole('button', { name: /^Adicionar ·/ }).click()
  await ver(biscoito, 'Biscoito Recheado 130g')
  await expect(campo).toHaveCount(0)
  await expect(cliente.getByRole('button', { name: /^Adicionar ·/ })).toBeVisible()

  await entrar(page, loja.email)
  await abrir(page, `/admin/produtos/${biscoito}`)
  const escolha = page.getByRole('combobox', { name: /Observação do cliente/ })
  await expect(escolha).toContainText('Sem o campo')
  await escolha.click()
  await page.getByRole('option', { name: 'Pode escrever' }).click()
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page.getByText('Produto atualizado.')).toBeVisible()
  await ver(biscoito, 'Biscoito Recheado 130g')
  await expect(campo).toBeVisible()
  await aparelho.close()
})
