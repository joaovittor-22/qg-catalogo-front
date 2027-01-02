import { expect, test } from '@playwright/test'
import { abrir, apertar, chamar, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('o formulário enche o carrinho, que a pessoa ajusta, junta ou recomeça', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'lista')

  // Loja sem variedade de mercado não oferece a lista.
  await produto(request, loja, 'Vela Aromática', 15)
  await abrir(page, `/${loja.slug}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByTestId('lista-inteligente')).toHaveCount(0)

  for (const [nome, preco] of [
    ['Arroz Tipo 1 1kg', 7],
    ['Feijão Carioca 1kg', 8],
    ['Óleo de Soja 900ml', 7],
    ['Açúcar Refinado 1kg', 5],
    ['Sal Refinado 1kg', 3],
    ['Macarrão Espaguete 500g', 5],
    ['Molho de Tomate 300g', 3],
    ['Leite Integral 1L', 6],
    ['Café em Pó 500g', 25],
    ['Ovos Brancos 12 Unidades', 12],
    ['Refrigerante Guaraná 2L', 9],
    ['Sabonete em Barra 90g', 4],
    ['Creme Dental 90g', 6],
    ['Chocolate ao Leite 80g', 9],
  ] as const)
    await produto(request, loja, nome, preco)

  // O convite é conferido de tempos em tempos na API: a página da lista já funciona.
  await abrir(page, `/${loja.slug}/lista`)
  const montar = page.getByRole('button', { name: 'Montar e ir para o carrinho' })
  await page.getByRole('button', { name: 'Desmarcar todas' }).click()
  await apertar(montar)
  await expect(page.getByRole('alert')).toContainText('Escolha pelo menos uma categoria')
  await page.getByRole('button', { name: 'Marcar todas', exact: true }).click()

  await page.getByRole('radio', { name: 'dia' }).check({ force: true })
  await page.getByLabel('Quanto tempo precisa durar?').fill('10')
  await page.getByLabel('Para quantas pessoas?').fill('3')
  await page.getByLabel('Para quantas pessoas?').press('Tab')
  await page.getByText('Guloseimas', { exact: true }).click()
  await page.getByText('Preço baixo', { exact: true }).click()
  await expect(page.getByRole('radio', { name: /Preço baixo/ })).toBeChecked()
  await apertar(montar)

  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/carrinho$`))
  const aviso = page.getByTestId('lista-montada')
  await expect(aviso).toContainText('Lista para 3 pessoas por 10 dias')
  const arroz = page.getByRole('article').filter({ hasText: 'Arroz Tipo 1 1kg' })
  await expect(arroz).toBeVisible()
  await expect(page.getByRole('article').filter({ hasText: 'Refrigerante' })).toBeVisible()
  await expect(page.getByText('Vela Aromática')).toHaveCount(0)

  // Edita como em qualquer carrinho e continua comprando.
  const itens = await page.getByRole('article').count()
  await arroz.getByRole('button', { name: 'Remover item' }).click()
  await expect(page.getByRole('article')).toHaveCount(itens - 1)
  await expect(page.getByRole('link', { name: 'Adicionar produtos' })).toHaveAttribute(
    'href',
    `/${loja.slug}`,
  )

  // Volta com as respostas guardadas; com o carrinho cheio, pergunta antes.
  await aviso.getByRole('link', { name: 'Mudar as respostas' }).click()
  await expect(page.getByLabel('Para quantas pessoas?')).toHaveValue('3')
  await page.getByLabel(/Quanto quer gastar/).fill('30,00')
  await apertar(montar)
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Substituir o carrinho' }))
  await expect(page).toHaveURL(/\/carrinho$/)
  await expect(aviso).toContainText('Não coube no orçamento')
  const guardado = await page.evaluate(
    (chave) => JSON.parse(localStorage.getItem(chave) ?? '[]') as Array<Record<string, number>>,
    `cart:${loja.slug}`,
  )
  const total = guardado.reduce((soma, i) => soma + (i.unitPrice ?? 0) * (i.quantity ?? 0), 0)
  expect(total).toBeGreaterThan(0)
  expect(total).toBeLessThanOrEqual(30)

  await apertar(page.getByRole('button', { name: 'Esvaziar' }))
  await apertar(page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }))
  await expect(page.getByText('Sua sacola está vazia')).toBeVisible()
  await expect(aviso).toHaveCount(0)
})

// Um produto de cada tipo: a loja só oferece a lista quando tem variedade.
const variedade = [
  'Arroz Tipo 1 1kg',
  'Feijão Carioca 1kg',
  'Óleo de Soja 900ml',
  'Açúcar Refinado 1kg',
  'Sal Refinado 1kg',
  'Macarrão Espaguete 500g',
  'Molho de Tomate 300g',
  'Leite Integral 1L',
  'Café em Pó 500g',
  'Ovos Brancos 12 Unidades',
  'Refrigerante Guaraná 2L',
  'Sabonete em Barra 90g',
  'Creme Dental 90g',
  'Farinha de Trigo 1kg',
  'Biscoito Cream Cracker 350g',
  'Detergente Neutro 500ml',
  'Papel Higiênico 12 Rolos',
]

test('o botão no alto da loja abre a lista, e o i ao lado explica o que ela faz', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'convite')
  for (const nome of variedade) await produto(request, loja, nome, 8)
  await abrir(page, `/${loja.slug}`)
  await expect(page.getByTestId('lista-inteligente')).toHaveText('Lista inteligente')
  await page.getByRole('button', { name: 'Sobre a lista inteligente' }).click()
  await expect(page.getByTestId('dica-lista')).toContainText('A gente enche o carrinho')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('dica-lista')).toHaveCount(0)
  await page.getByTestId('lista-inteligente').click()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/lista$`))
  await expect(page.getByRole('heading', { name: 'Lista inteligente' })).toBeVisible()
})

test('voltar antes de a lista carregar mostra a loja de novo', async ({ page, request }) => {
  const loja = await lojaPronta(request, 'volta')
  for (const nome of variedade) await produto(request, loja, nome, 8)
  await abrir(page, `/${loja.slug}`)
  await page.route('**/api/storefront/**', async (rota) => {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    await rota.continue().catch(() => undefined)
  })
  await page.getByTestId('lista-inteligente').click()
  await expect(page).toHaveURL(new RegExp(`/${loja.slug}/lista$`))
  await page.goBack()
  await expect(page.getByTestId('lista-inteligente')).toBeVisible()
  await expect(page.locator('.loading-overlay')).toHaveCount(0)
})

test('as marcas são escolhidas num modal, que acha até a digitada errado', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'marcas')
  const comMarca = (nome: string, marca: string, preco: number) =>
    chamar(
      request,
      'POST',
      '/api/admin/produtos',
      { nome, descricao: marca, categoriaId: loja.categoriaId, preco, ativo: true },
      loja.token,
    )
  await comMarca('Arroz Tipo 1 Barato 1kg', 'Baratinho', 5)
  await comMarca('Arroz Tipo 1 Tio João 1kg', 'Tio João', 9)
  await comMarca('Panela de Pressão 4,5L', 'Panelux', 90)
  const outras = [
    'Nestlé',
    'Coca-Cola',
    'Piracanjuba Alimentos',
    'Santa Helena Doces',
    'Produtos Dona Benta',
    'Companhia União',
    'Laticínios Tirolez',
    'Marilan Biscoitos',
    'Fábrica Vitarella',
    'Granja Mantiqueira',
  ]
  for (const marca of outras) await comMarca(`Chocolate ao Leite ${marca} 80g`, marca, 9)

  await abrir(page, `/${loja.slug}/lista`)
  await apertar(page.getByRole('button', { name: 'Escolher marcas' }))
  const modal = page.getByRole('dialog')
  const contagem = modal.getByTestId('marcas-selecionadas')
  const busca = modal.getByRole('searchbox', { name: 'Buscar marca' })
  await expect(contagem).toHaveText('Nenhuma marca selecionada')
  await expect(modal.getByLabel('Tio João')).toBeVisible()
  // Marca que nunca entraria numa lista de mercado não é oferecida.
  await expect(modal.getByLabel('Panelux')).toHaveCount(0)

  await busca.fill('tiojoao')
  await expect(modal.getByRole('checkbox')).toHaveCount(1)
  await modal.getByLabel('Tio João').check()
  await expect(contagem).toHaveText('1 marca selecionada')

  // Digitada errado, a parecida vem como sugestão.
  await busca.fill('neslte')
  await expect(modal).toContainText('Não achamos “neslte”. Você quis dizer:')
  await modal.getByLabel('Nestlé').check()
  await expect(contagem).toHaveText('2 marcas selecionadas')
  await busca.fill('samsung')
  await expect(modal).toContainText('Não achamos essa marca')
  await busca.fill('')
  // As escolhidas vêm na frente.
  await expect(modal.getByRole('checkbox').nth(1)).toBeChecked()
  await apertar(modal.getByRole('button', { name: 'Concluir' }))

  // No formulário, as escolhidas; com muitas, "Ver todas".
  const escolhidas = page.getByRole('list', { name: 'Marcas selecionadas' })
  await expect(escolhidas.getByRole('button')).toHaveCount(2)
  await expect(page.getByRole('button', { name: /Ver todas/ })).toHaveCount(0)
  await apertar(page.getByRole('button', { name: 'Adicionar ou tirar marcas' }))
  for (const marca of outras.slice(1)) await modal.getByLabel(marca).check()
  await expect(contagem).toHaveText('11 marcas selecionadas')
  await apertar(modal.getByRole('button', { name: 'Concluir' }))
  const verTodas = page.getByRole('button', { name: 'Ver todas (11)' })
  await expect(verTodas).toBeVisible()
  const ultima = escolhidas.getByRole('button', { name: `Tirar ${outras.at(-1)}` })
  await expect(ultima).toBeHidden()
  await apertar(verTodas)
  await expect(ultima).toBeVisible()
  await apertar(ultima)
  await expect(
    page.getByRole('list', { name: 'Marcas selecionadas' }).getByRole('listitem'),
  ).toHaveCount(10)

  // A marca escolhida vale mais que o preço comum.
  await apertar(page.getByRole('button', { name: 'Montar e ir para o carrinho' }))
  await expect(page).toHaveURL(/\/carrinho$/)
  await expect(
    page.getByRole('article').filter({ hasText: 'Arroz Tipo 1 Tio João 1kg' }),
  ).toBeVisible()
  await expect(page.getByText('Arroz Tipo 1 Barato 1kg')).toHaveCount(0)
})
