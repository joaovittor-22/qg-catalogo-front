import { expect, test } from '@playwright/test'

import { abrir, chamar, lojaPronta, produto, semBack } from './support'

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
  await page.getByPlaceholder('O que você procura hoje?').fill('suco')
  await expect(produtos).toHaveCount(24)
})
