import { expect, test } from '@playwright/test'

test('redireciona rota administrativa sem sessão para o login', async ({ page }) => {
  await page.goto('/admin', { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible()
})

test('login possui campos e foco acessíveis', async ({ page }) => {
  await page.goto('/login', { waitUntil: 'domcontentloaded' })
  const email = page.getByLabel('E-mail')
  const password = page.getByLabel('Senha')
  await expect(email).toBeVisible()
  await expect(password).toBeVisible()
  await email.focus()
  await page.keyboard.press('Tab')
  await expect(password).toBeFocused()
})
