import { expect, test } from '@playwright/test'

import { abrir, buscar, chamar, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa do back: use scripts/e2e.sh')

test('a página inicial tem seções e as listas carregam por partes', async ({ page, request }) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'inicio')
  const categoria = (nome: string) =>
    chamar<{ id: number }>(
      request,
      'POST',
      '/api/admin/categorias',
      { nome, ativo: true },
      loja.token,
    )
  const bebidas = await categoria('Bebidas')
  const feira = await categoria('Hortifrúti')
  for (let i = 1; i <= 30; i++)
    await produto(
      request,
      { ...loja, categoriaId: bebidas.id },
      `Suco ${String(i).padStart(2, '0')}`,
      8,
    )
  await produto(request, { ...loja, categoriaId: feira.id }, 'Banana Prata 1kg', 6)

  await abrir(page, `/${loja.slug}`)
  const secao = (nome: string) => page.getByRole('region', { name: nome, exact: true })
  await expect(secao('Feira').getByRole('listitem')).toHaveCount(1)
  // O cliente não vê quantos produtos a loja tem.
  await expect(page.getByText(/^\d+ ite(m|ns)$|Mostrando \d+ de/)).toHaveCount(0)
  await expect(secao('Bebidas').getByRole('listitem')).toHaveCount(10)
  // Sem preço promocional não há oferta: a loja não anuncia desconto que não existe.
  await expect(secao('Oferta do dia')).toHaveCount(0)

  await chamar(
    request,
    'POST',
    '/api/admin/produtos',
    {
      nome: 'Tomate 1kg',
      categoriaId: feira.id,
      preco: 10,
      precoPromocional: 7.5,
      ativo: true,
    },
    loja.token,
  )
  await abrir(page, `/${loja.slug}`)
  await expect(secao('Oferta do dia').getByText('Tomate 1kg')).toBeVisible()
  await expect(secao('Oferta do dia').getByText('R$ 7,50')).toBeVisible()

  // O círculo do "+" é pequeno, mas a área de toque não.
  const adicionar = secao('Feira').getByRole('button', { name: 'Adicionar Banana Prata 1kg' })
  const area = await adicionar.boundingBox()
  expect(area?.width).toBeGreaterThanOrEqual(44)
  expect(area?.height).toBeGreaterThanOrEqual(44)
  await adicionar.click()
  await expect(page.getByRole('link', { name: /Ver carrinho com/ })).toBeVisible()

  // Seção que não é categoria também abre inteira.
  await page.getByRole('link', { name: 'Ver todos: Oferta do dia' }).click()
  await expect(page).toHaveURL(/secao=oferta-do-dia/)
  await expect(page.getByRole('button', { name: /^Ver detalhes de / })).toHaveCount(1)
  await page.goBack()

  // "Ver todos" cabe na tela, abre a categoria e traz o resto aos poucos.
  await page.getByRole('link', { name: 'Ver todos: Bebidas' }).click()
  await expect(page).toHaveURL(new RegExp(`categoria=${bebidas.id}`))
  const produtos = page.getByRole('button', { name: /^Ver detalhes de / })
  await expect(produtos).toHaveCount(24)
  await expect(page.getByText(/^\d+ ite(m|ns)$|Mostrando \d+ de/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Ver mais produtos' }).click()
  await expect(produtos).toHaveCount(30)
  await expect(page.getByRole('button', { name: 'Ver detalhes de Suco 25' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Ver mais produtos' })).toHaveCount(0)

  // O endereço guarda a categoria: recarregar fica nela, e o "voltar" sai dela, não da loja.
  await page.reload()
  await expect(produtos).toHaveCount(24)
  await expect(page.getByRole('button', { name: 'Bebidas', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // Cada chip de categoria tem o seu desenho, "Todos" também.
  const chips = page.getByRole('navigation', { name: 'Categorias' }).getByRole('button')
  await expect(chips.filter({ hasText: 'Hortifrúti' })).toBeVisible()
  await expect(chips.filter({ has: page.locator('svg') })).toHaveCount(await chips.count())
  await page.goBack()
  await expect(secao('Feira')).toBeVisible()

  // A busca também vem por partes e vale na loja inteira.
  await buscar(page, 'suco')
  await expect(produtos).toHaveCount(24)
})

test('a categoria abre separada por tipo; a lista inteira só no "Ver todos" ou na busca', async ({
  page,
  request,
  isMobile,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'tipos')
  const { id } = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Bebidas', ativo: true },
    loja.token,
  )
  const varios = async (nome: string, quantos: number) => {
    for (let i = 1; i <= quantos; i++)
      await produto(
        request,
        { ...loja, categoriaId: id },
        `${nome} ${String(i).padStart(2, '0')}`,
        8,
      )
  }
  await varios('Suco de Uva', 4)
  await varios('Cerveja Pilsen', 26)
  await varios('Refrigerante Cola', 12)
  await varios('Novidade', 1)

  await abrir(page, `/${loja.slug}?categoria=${id}`)
  const tipo = (nome: string) => page.getByRole('region', { name: nome, exact: true })
  const produtos = page.getByRole('button', { name: /^Ver detalhes de / })
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Cervejas',
    'Refrigerantes',
    'Sucos e néctares',
    'Outros',
  ])
  await expect(tipo('Cervejas').getByRole('listitem')).toHaveCount(10)
  await expect(tipo('Sucos e néctares').getByRole('listitem')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Ver mais produtos' })).toHaveCount(0)

  // "Ver todos" abre o tipo inteiro, por partes, e o "voltar" devolve onde a pessoa estava.
  const sucos = page.getByRole('link', { name: 'Ver todos: Sucos e néctares' })
  await sucos.scrollIntoViewIfNeeded()
  const altura = await page.evaluate(() => window.scrollY)
  await sucos.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Sucos e néctares' })).toBeVisible()
  await expect(produtos).toHaveCount(4)
  await page.goBack()
  await expect(tipo('Outros')).toBeAttached()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(altura - 80)

  await page.getByRole('link', { name: 'Ver todos: Cervejas' }).click()
  await expect(page).toHaveURL(/grupo=cervejas/)
  await expect(produtos).toHaveCount(24)
  await page.getByRole('button', { name: 'Ver mais produtos' }).click()
  await expect(produtos).toHaveCount(26)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Cervejas' })).toBeVisible()
  await page.getByRole('link', { name: 'Voltar para Bebidas' }).click()
  await expect(tipo('Refrigerantes')).toBeVisible()

  await page.getByRole('link', { name: 'Ver tudo em Bebidas' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Todos os produtos' })).toBeVisible()
  await expect(produtos).toHaveCount(24)

  // A busca é sempre uma lista, na loja inteira: a categoria aberta deixa de estar selecionada.
  await page.getByRole('link', { name: 'Voltar para Bebidas' }).click()
  await expect(tipo('Cervejas')).toBeVisible()
  const chip = (nome: string) =>
    page.getByRole('navigation', { name: 'Categorias' }).getByRole('button', { name: nome })
  await expect(chip('Bebidas')).toHaveAttribute('aria-pressed', 'true')
  const busca = page.getByPlaceholder('O que você procura hoje?')
  await buscar(page, 'refrigerante')
  await expect(produtos).toHaveCount(12)
  await expect(tipo('Cervejas')).toHaveCount(0)
  await expect(chip('Bebidas')).toHaveAttribute('aria-pressed', 'false')
  await expect(chip('Todos')).toHaveAttribute('aria-pressed', 'true')
  await expect(page).not.toHaveURL(/categoria=/)
  // No celular, o campo perde o foco para o teclado sair da frente dos resultados.
  if (!isMobile) await expect(busca).toBeFocused()

  // Escolher uma categoria sai da busca.
  await chip('Bebidas').click()
  await expect(tipo('Cervejas')).toBeVisible()
  await expect(busca).toHaveValue('')

  // Apagar a busca, o "voltar" do navegador e o da tela devolvem a categoria.
  const terminar = [
    () => busca.fill(''),
    () => page.goBack(),
    () => page.getByRole('button', { name: 'Voltar para Bebidas' }).click(),
  ]
  for (const acao of terminar) {
    await buscar(page, 'refrigerante')
    await expect(chip('Todos')).toHaveAttribute('aria-pressed', 'true')
    await expect(produtos).toHaveCount(12)
    await acao()
    await expect(chip('Bebidas')).toHaveAttribute('aria-pressed', 'true')
    await expect(tipo('Cervejas')).toBeVisible()
    await expect(busca).toHaveValue('')
  }

  // Outra categoria escolhida durante a busca vale no lugar dela.
  await buscar(page, 'refrigerante')
  await expect(chip('Todos')).toHaveAttribute('aria-pressed', 'true')
  await chip('Mercearia').click()
  await expect(chip('Mercearia')).toHaveAttribute('aria-pressed', 'true')
  await expect(busca).toHaveValue('')
  await page.goBack()
  await expect(chip('Bebidas')).toHaveAttribute('aria-pressed', 'true')

  // Dentro de um tipo, volta para o mesmo tipo.
  await page.getByRole('link', { name: 'Ver todos: Cervejas' }).click()
  await expect(page).toHaveURL(/grupo=cervejas/)
  await buscar(page, 'refrigerante')
  await expect(page).not.toHaveURL(/categoria=/)
  await busca.fill('')
  await expect(page.getByRole('heading', { level: 1, name: 'Cervejas' })).toBeVisible()
  await expect(page).toHaveURL(/grupo=cervejas/)
})
