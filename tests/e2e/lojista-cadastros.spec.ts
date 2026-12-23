import { expect, test } from '@playwright/test'
import { abrir, apertar, chamar, entrar, lojaPronta, produto, semBack, SENHA } from './support'

/**
 * Cadastros do lojista pelas telas: categorias (renomear, desativar, remover, importar),
 * produtos (editar com promoção, desativar, remover), faixas de entrega, entregadores
 * (editar, desativar, reativar) e atendentes (editar, desativar, excluir).
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('categorias e produtos: renomear, desativar, remover, importar e editar com promoção', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'cadastros')
  await produto(request, loja, 'Sabonete 90g', 3.5)
  await entrar(page, loja.email)

  // Categoria nova: cria, renomeia, desativa e remove.
  await abrir(page, '/admin/categorias')
  await page.getByLabel('Nome').fill('Bebidas')
  await apertar(page.getByRole('button', { name: 'Criar' }))
  await page.getByRole('button', { name: 'Editar Bebidas' }).click()
  await page.getByLabel('Nome').fill('Bebidas geladas')
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByRole('button', { name: 'Editar Bebidas geladas' })).toBeVisible()
  await page.getByLabel('Selecionar Bebidas geladas').check()
  await page.getByRole('button', { name: 'Desativar' }).click()
  const bebidas = page
    .locator('div')
    .filter({ hasText: /^Bebidas geladas/ })
    .last()
  await expect(page.getByText('Inativa').first()).toBeVisible()
  await page.getByLabel('Selecionar Bebidas geladas').check()
  await page.getByRole('button', { name: 'Remover' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByRole('button', { name: 'Editar Bebidas geladas' })).toHaveCount(0)
  await expect(bebidas).toHaveCount(0)

  // Importar uma categoria do catálogo global.
  await abrir(page, '/admin/importar/categorias')
  await page.locator('input[type="checkbox"]:not([disabled])').first().check()
  await apertar(page.getByRole('button', { name: 'Importar 1 categoria' }))
  await expect(page.getByText(/1 importados/)).toBeVisible()

  // Produto: editar nome e promoção.
  await abrir(page, '/admin/produtos')
  await page.getByRole('link', { name: 'Sabonete 90g' }).click()
  await expect(page.getByRole('button', { name: 'Salvar produto' })).toBeVisible()
  await page.getByLabel('Nome *').fill('Sabonete Erva-doce 90g')
  await page.getByLabel('Promocional').fill('299')
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await abrir(page, '/admin/produtos')
  await expect(page.getByRole('link', { name: 'Sabonete Erva-doce 90g' })).toBeVisible()
  await expect(page.getByText('R$ 2,99').first()).toBeVisible()

  // Desativar e remover em lote.
  await page.getByLabel('Selecionar Sabonete Erva-doce 90g').check()
  await page.getByRole('button', { name: 'Desativar' }).click()
  await expect(page.getByText('Inativo').first()).toBeVisible()
  await page.getByLabel('Selecionar Sabonete Erva-doce 90g').check()
  await page.getByRole('button', { name: 'Remover' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByRole('link', { name: 'Sabonete Erva-doce 90g' })).toHaveCount(0)
})

test('entrega, entregadores e atendentes: faixa, editar, desativar, reativar e excluir', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'equipe')
  await chamar(
    request,
    'POST',
    '/api/admin/entregadores',
    { nome: 'Caio Moto', username: 'caiomoto', senha: 'Segredo-123', ativo: true },
    loja.token,
  )
  await chamar(
    request,
    'POST',
    '/api/admin/atendentes',
    { nome: 'Bia Caixa', usuario: 'bia', senha: SENHA },
    loja.token,
  )
  await entrar(page, loja.email)

  // Faixa de entrega: adiciona e exclui.
  await abrir(page, '/admin/entrega')
  await page.getByLabel('Até (km)').fill('3')
  await page.getByLabel('Frete (R$)').fill('500')
  await apertar(page.getByRole('button', { name: 'Adicionar faixa' }))
  await expect(page.getByText('Até 3 km')).toBeVisible()
  await page.getByRole('button', { name: 'Excluir faixa 1' }).click()
  await expect(page.getByText('Até 3 km')).toHaveCount(0)

  // Entregador: edita o nome, desativa e reativa.
  await abrir(page, '/admin/entregadores')
  const caio = page
    .locator('div')
    .filter({ hasText: /^Caio Moto/ })
    .first()
  await page.getByRole('button', { name: 'Editar' }).first().click()
  await page.getByLabel('Nome').fill('Caio Ferreira')
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByText('Caio Ferreira atualizado.')).toBeVisible()
  await page.getByRole('button', { name: 'Desativar' }).first().click()
  await expect(page.getByText('Desativado').first()).toBeVisible()
  await page.getByRole('button', { name: 'Reativar' }).first().click()
  await expect(page.getByText('Ativo', { exact: true }).first()).toBeVisible()
  await expect(caio).toHaveCount(0)

  // Atendente: edita, desativa e exclui.
  await abrir(page, '/admin/atendentes')
  const bia = page.getByTestId('atendente-bia')
  await bia.getByRole('button', { name: 'Editar' }).click()
  await page.getByLabel('Nome').fill('Beatriz Caixa')
  await page.getByLabel('Nova senha (opcional)').fill('Outra-senha1')
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByText('Beatriz Caixa atualizado.')).toBeVisible()
  await bia.getByRole('button', { name: 'Desativar' }).click()
  await expect(bia).toContainText('Desativado')
  await page.getByRole('button', { name: 'Excluir Beatriz Caixa' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click()
  await expect(bia).toHaveCount(0)
})
