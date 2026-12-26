import { expect, test } from '@playwright/test'
import { abrir, lojaPronta, produto, semBack, tornarPublica } from './support'

test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('a loja pública mostra o estado do IP e a pessoa troca; a privada não pergunta', async ({
  browser,
  request,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'estado')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)
  // O nginx informa o IP de quem visita; este é de Goiânia.
  const contexto = await browser.newContext({ extraHTTPHeaders: { 'X-Real-IP': '177.0.9.10' } })
  const page = await contexto.newPage()
  await abrir(page, `/${loja.slug}`)
  await expect(page.getByTestId('estado')).toHaveCount(0)

  await tornarPublica(request, loja)
  await abrir(page, `/${loja.slug}`)
  const estado = page.getByTestId('estado')
  await expect(estado).toContainText('Goiás')

  const escolher = async (nome: string) => {
    await estado.click()
    await page.getByRole('dialog').getByRole('combobox').click()
    await page.getByRole('option', { name: nome, exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await escolher('Bahia')
  await expect(estado).toContainText('Bahia')
  // Fica no aparelho: vale na próxima visita, já na página que vem do servidor.
  await page.reload()
  await expect(estado).toContainText('Bahia')
  await escolher('Descobrir pela minha internet')
  await expect(estado).toContainText('Goiás')
  await contexto.close()
})
