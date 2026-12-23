import { expect, test } from '@playwright/test'

import { abrir, chamar, lojaPronta, produto } from './support'

test('a busca do cardápio acha por tipo, marca e categoria, não só pelo título', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'busca')
  await produto(request, loja, 'Coca-Cola 2L', 10)
  await produto(request, loja, 'Sabão Líquido Omo 3L', 40)
  const limpeza = await chamar<{ id: number }>(
    request,
    'POST',
    '/api/admin/categorias',
    { nome: 'Limpeza da Casa', ativo: true },
    loja.token,
  )
  await produto(request, { ...loja, categoriaId: limpeza.id }, 'Vassoura Noviça', 18)
  await produto(request, { ...loja, categoriaId: limpeza.id }, 'Rodo 40cm', 15)

  await abrir(page, `/${loja.slug}`)
  const busca = page.getByPlaceholder('O que você procura hoje?')
  const resultados = page.getByRole('button', { name: /^Ver detalhes de / })
  const casos: Array<[string, string[]]> = [
    ['refrigerantes', ['Coca-Cola 2L']],
    ['lava roupas omo', ['Sabão Líquido Omo 3L']],
    ['limpeza', ['Vassoura Noviça', 'Rodo 40cm']],
    ['vassoura limpeza', ['Vassoura Noviça']],
  ]
  for (const [texto, nomes] of casos) {
    await busca.fill(texto)
    await expect(page.getByRole('heading', { name: `Busca por “${texto}”` })).toBeVisible()
    for (const nome of nomes) {
      await expect(page.getByRole('button', { name: `Ver detalhes de ${nome}` })).toBeVisible()
    }
    await expect(resultados).toHaveCount(nomes.length)
  }

  // Relevância: o produto antes de quem só tem a palavra no nome.
  await produto(request, loja, 'Biscoito de Leite 200g', 5)
  await produto(request, loja, 'Leite Integral 1L', 6)
  await busca.fill('leite')
  await expect(resultados).toHaveCount(2)
  await expect(resultados.first()).toHaveAccessibleName('Ver detalhes de Leite Integral 1L')
  await expect(page.getByTestId('busca-corrigida')).toHaveCount(0)

  // Palavra digitada errada: mostra a mais parecida e diz o que fez.
  for (const [errado, certo, nome] of [
    ['vasoura', 'vassoura', 'Vassoura Noviça'],
    ['cocacola', 'coca cola', 'Coca-Cola 2L'],
    ['refrigerente', 'refrigerante', 'Coca-Cola 2L'],
  ]) {
    await busca.fill(errado!)
    await expect(page.getByRole('heading', { name: `Busca por “${certo}”` })).toBeVisible()
    await expect(page.getByTestId('busca-corrigida')).toContainText(`Não achamos “${errado}”`)
    await expect(resultados).toHaveCount(1)
    await expect(page.getByRole('button', { name: `Ver detalhes de ${nome}` })).toBeVisible()
  }

  await busca.fill('produto que não existe')
  await expect(page.getByText('Nada por aqui')).toBeVisible()
})
