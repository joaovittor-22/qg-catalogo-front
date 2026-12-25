import { expect, test } from '@playwright/test'

test('carrega o catálogo real e mantém a marca técnica fora da tela', async ({ page }) => {
  await page.goto('/loja', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Escolha seus produtos' })).toBeVisible({
    timeout: 30_000,
  })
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

test('mantém o fluxo cliente responsivo nos viewports prioritários', async ({ page }) => {
  const viewports = [
    { width: 320, height: 720 },
    { width: 360, height: 800 },
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 412, height: 915 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1366, height: 768 },
  ]

  for (const viewport of viewports) {
    await page.setViewportSize(viewport)
    await page.goto('/loja', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: 'Escolha seus produtos' })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(
      overflow,
      `${viewport.width}px não deve possuir overflow horizontal`,
    ).toBeLessThanOrEqual(1)
    const addButton = page.getByRole('button', { name: /^Adicionar / }).first()
    const box = await addButton.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('produto, sacola e checkout permanecem utilizáveis no mobile', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/loja', { waitUntil: 'domcontentloaded' })
  await page
    .getByRole('button', { name: /^Ver detalhes de / })
    .first()
    .click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible({ timeout: 15_000 })
  await expect(dialog.getByRole('button', { name: /^Adicionar ·/ })).toBeVisible()
  await dialog.getByRole('button', { name: /^Adicionar ·/ }).click()
  await expect(dialog).toBeHidden()
  const cartLink = page.getByRole('link', { name: /Ver carrinho com/ })
  await expect(cartLink).toBeVisible()
  await expect(cartLink).toHaveAttribute('href', '/loja/carrinho')
  await cartLink.click()
  await page.waitForURL('**/loja/carrinho')
  await expect(page.getByRole('heading', { name: 'Seu pedido' })).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('link', { name: /Continuar/ })).toBeVisible()
  await page.getByRole('link', { name: /Continuar/ }).click()
  await expect(page.getByRole('heading', { name: 'Finalizar pedido' })).toBeVisible()
  await expect(page.getByLabel('Telefone')).toHaveAttribute('inputmode', 'tel')
  await expect(page.getByLabel('CEP')).toHaveAttribute('inputmode', 'numeric')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})
