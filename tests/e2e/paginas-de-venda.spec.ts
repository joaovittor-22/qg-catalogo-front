import { expect, test, type Page } from '@playwright/test'
import { abrir, entrar, PLATAFORMA_EMAIL, PLATAFORMA_SENHA, semBack } from './support'

test.skip(semBack, 'precisa do back local (E2E_API_URL)')

/** Desce até o fim, para as imagens tardias carregarem, e confere que nenhuma falhou. */
async function imagensCarregadas(page: Page) {
  for (const imagem of await page.locator('main img, .landing img').all()) {
    await imagem.scrollIntoViewIfNeeded()
    await expect
      .poll(() => imagem.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0)
  }
}
const semRolagemLateral = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBeLessThanOrEqual(0)

test('da página inicial ao tipo de loja: vídeo, cards, marca própria e casos de uso', async ({
  page,
}) => {
  test.setTimeout(90_000)
  const barrados: string[] = []
  page.on('console', (m) => {
    if (m.text().includes('Content Security Policy')) barrados.push(m.text())
  })
  const baixados: string[] = []
  page.on('request', (r) => {
    if (r.url().endsWith('.mp4')) baixados.push(r.url())
  })
  await abrir(page, '/')
  const video = page.getByTestId('video-da-loja')
  await video.scrollIntoViewIfNeeded()
  expect(baixados, 'o vídeo só baixa quando a pessoa toca').toEqual([])
  const duracao = await video.evaluate(async (el: HTMLVideoElement) => {
    el.muted = true
    await el.play()
    return el.duration
  })
  expect(duracao).toBeGreaterThan(30)
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0)
  await expect(page.getByTestId('marca-propria')).toContainText('padariatrigoelenha.com.br')
  await expect(page.getByTestId('tipos-de-loja').getByRole('link')).toHaveCount(8)
  await imagensCarregadas(page)
  await semRolagemLateral(page)

  await page
    .getByTestId('tipos-de-loja')
    .getByRole('link', { name: /Padaria/ })
    .click()
  await expect(page).toHaveURL(/\/para\/padaria$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('padaria')
  await expect(page.getByTestId('casos-de-uso').getByRole('listitem')).toHaveCount(3)
  await expect(page.getByTestId('tipos-de-loja').getByRole('link')).toHaveCount(7)
  await imagensCarregadas(page)
  await semRolagemLateral(page)
  expect(barrados).toEqual([])
})

test('tipo de loja que não existe responde 404', async ({ request }) => {
  for (const caminho of ['/para/farmacia', '/para/Padaria', '/para/padaria%00'])
    expect((await request.get(caminho)).status(), caminho).toBe(404)
  expect((await request.get('/para/padaria')).headers()['x-robots-tag']).toBeUndefined()
})

test('a visita por anúncio aparece na plataforma, uma vez por aba', async ({ page }) => {
  test.setTimeout(90_000)
  const visitas: number[] = []
  page.on('response', (r) => {
    if (r.url().endsWith('/api/site/visita')) visitas.push(r.status())
  })
  await abrir(page, '/para/padaria?gclid=teste&utm_campaign=teste')
  await expect.poll(() => visitas).toEqual([204])
  await abrir(page, '/')
  await page.waitForTimeout(800)
  expect(visitas).toEqual([204])

  await entrar(page, PLATAFORMA_EMAIL, PLATAFORMA_SENHA)
  await abrir(page, '/plataforma/analises')
  await expect(
    page.getByTestId('origens').getByRole('row', { name: /Anúncio.*Google/i }),
  ).toHaveText(/[1-9]/)
})
