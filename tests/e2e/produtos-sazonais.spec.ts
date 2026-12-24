import { expect, test } from '@playwright/test'
import { abrir, apertar, entrar, lojaPronta, produto, semBack } from './support'

/** O lojista muda a época do panetone, e o cardápio segue na hora. */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

test('panetone: o período do painel decide se aparece no cardápio', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(120_000)
  const loja = await lojaPronta(request, 'sazonal')
  const panetone = await produto(request, loja, 'Panetone Frutas 400g', 20)
  await produto(request, loja, 'Arroz Tipo 1 5kg', 25)

  await entrar(page, loja.email)
  await abrir(page, '/admin/sazonais')
  const cartao = page.getByTestId('sazonal-PANETONE')
  await expect(cartao).toContainText(
    'Aparece de 1º de dezembro a 15 de janeiro do ano seguinte, todo ano.',
  )
  await expect(cartao).toContainText('Produtos ativos: 1.')
  await expect(page.getByTestId('sazonal-OVO_DE_PASCOA')).toContainText(
    'Aparece de 1º de março a 15 de abril, todo ano.',
  )

  // Um mês e meio à frente, com folga para o fuso: fora de época hoje, em qualquer dia do ano.
  const mes = (adiante: number) =>
    new Date(new Date().getFullYear(), new Date().getMonth() + adiante, 1).toLocaleDateString(
      'pt-BR',
      { month: 'long' },
    )
  const escolher = async (campo: string, opcao: string) => {
    await cartao.getByRole('combobox', { name: campo }).click()
    await page.getByRole('option', { name: opcao, exact: true }).click()
  }
  await escolher('Começa em: mês', mes(2))
  await escolher('Termina em: mês', mes(3))
  await apertar(page.getByRole('button', { name: 'Salvar períodos' }))
  await expect(page.getByText('Períodos atualizados.')).toBeVisible()
  await expect(cartao).toContainText('Fora de época hoje')
  await abrir(page, '/admin/produtos')
  await expect(page.getByText('Fora de época')).toHaveCount(1)

  const cliente = await (await browser.newContext()).newPage()
  await abrir(cliente, `/${loja.slug}`)
  await expect(cliente.getByRole('heading', { name: 'Arroz Tipo 1 5kg' }).first()).toBeVisible()
  await expect(cliente.getByRole('heading', { name: 'Panetone Frutas 400g' })).toHaveCount(0)

  // Neste produto a loja prefere vender sempre.
  await abrir(page, `/admin/produtos/${panetone}`)
  const epoca = page.getByRole('combobox', { name: /Aparece no cardápio/ })
  await expect(epoca).toContainText('Época de panetone')
  await epoca.click()
  await page.getByRole('option', { name: 'O ano todo', exact: true }).click()
  await apertar(page.getByRole('button', { name: 'Salvar produto' }))
  await expect(page.getByText('Produto atualizado.')).toBeVisible()
  await abrir(cliente, `/${loja.slug}`)
  await expect(cliente.getByRole('heading', { name: 'Panetone Frutas 400g' }).first()).toBeVisible()
  await cliente.context().close()
})
