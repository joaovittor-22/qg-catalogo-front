import { expect, test } from '@playwright/test'

test('carrega o catálogo real e mantém a marca técnica fora da tela', async ({ page }) => {
  await page.goto('/loja', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Escolha seus produtos' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Categorias' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Ver detalhes de / }).first()).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/boraned/i)
})

test('permite navegar pelo catálogo com teclado', async ({ page }) => {
  await page.goto('/loja', { waitUntil: 'domcontentloaded' })
  const search = page.getByRole('searchbox', { name: 'Buscar' })
  await search.focus()
  await expect(search).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Todos' })).toBeFocused()
})
