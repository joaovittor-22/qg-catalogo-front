import { expect, test } from '@playwright/test'
import {
  abrir,
  apertar,
  entrar,
  idUnico,
  PLATAFORMA_EMAIL,
  PLATAFORMA_SENHA,
  semBack,
} from './support'

/**
 * Super admin pelas telas: produto do catálogo global (criar, editar, remover — o próprio teste
 * remove o que criou), categoria global (renomear e voltar ao nome original) e plano (criar e
 * editar o preço; os planos "Plano E2E" saem na limpeza do scripts/e2e.sh).
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('catálogo global: cria, edita e remove um produto; renomeia uma categoria e volta', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const nome = `Produto E2E ${idUnico()}`
  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)

  await abrir(page, '/plataforma/catalogo/produtos/novo')
  await page.getByLabel('Nome *').fill(nome)
  await page.getByRole('combobox').first().click()
  await page.getByRole('option').first().click()
  await page.getByLabel('Preço sugerido *').fill('1290')
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page).toHaveURL(/\/plataforma\/catalogo\/produtos$/)
  await page.getByPlaceholder('Buscar no catálogo global').fill(nome)
  await expect(page.getByText(nome)).toBeVisible()

  await apertar(page.getByRole('button', { name: `Editar ${nome}` }))
  // Link direto (F5) também abre o formulário: os dados vêm com a sessão no servidor.
  await expect(page).toHaveURL(/\/plataforma\/catalogo\/produtos\/\d+$/)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await expect(page.getByLabel('Nome *')).toHaveValue(nome)
  await page.getByLabel('Preço sugerido *').fill('1490')
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page).toHaveURL(/\/plataforma\/catalogo\/produtos$/)
  await page.getByPlaceholder('Buscar no catálogo global').fill(nome)
  await expect(page.getByText('R$ 14,90').first()).toBeVisible()

  await apertar(page.getByRole('button', { name: `Remover ${nome}` }))
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByText(nome)).toHaveCount(0)

  // Categoria global: renomeia e volta ao nome original (não deixa sobra no catálogo).
  await abrir(page, '/plataforma/catalogo/categorias')
  const editar = page.getByRole('button', { name: /^Editar / }).first()
  const original = ((await editar.getAttribute('aria-label')) ?? '').replace(/^Editar /, '')
  await apertar(editar)
  await page.getByLabel('Nome').fill(`${original} (E2E)`)
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByRole('button', { name: `Editar ${original} (E2E)` })).toBeVisible()
  await apertar(page.getByRole('button', { name: `Editar ${original} (E2E)` }))
  await page.getByLabel('Nome').fill(original)
  await apertar(page.getByRole('button', { name: 'Salvar' }))
  await expect(page.getByRole('button', { name: `Editar ${original}`, exact: true })).toBeVisible()
})

test('visão geral do super admin abre direto pelo endereço (F5)', async ({ page }) => {
  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')
  await expect(page.getByText('Lojas inscritas')).toBeVisible()
  await expect(page.getByText('Não foi possível', { exact: false })).toHaveCount(0)
})

test('planos: cria um plano e edita o preço', async ({ page }) => {
  test.setTimeout(120_000)
  const nome = `Plano E2E ${idUnico()}`
  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)

  await abrir(page, '/plataforma/planos/novo')
  await page.getByTestId('plano-nome').fill(nome)
  await page.getByTestId('plano-valor-mensal').fill('5990')
  await apertar(page.getByTestId('plano-salvar'))
  await expect(page).toHaveURL(/\/plataforma\/planos$/)
  const cartao = page.locator('[data-testid^="plano-"]', { hasText: nome })
  await expect(cartao).toContainText('59,90')

  await cartao.getByRole('button', { name: 'Editar' }).click()
  await page.getByTestId('plano-valor-mensal').fill('6990')
  await apertar(page.getByTestId('plano-salvar'))
  await expect(page).toHaveURL(/\/plataforma\/planos$/)
  await expect(page.locator('[data-testid^="plano-"]', { hasText: nome })).toContainText('69,90')
})
