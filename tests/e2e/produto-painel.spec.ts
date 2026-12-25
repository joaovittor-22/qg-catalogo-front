import { expect, test } from '@playwright/test'
import { abrir, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('o botão de fechar o produto fica livre do título, por maior que ele seja', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'painel')
  const nomes = [
    'Pão',
    'Biscoito Recheado Sabor Chocolate com Baunilha Tamanho Família Leve Mais Pague Menos 360g',
    `Supercalifragilístico${'espialidoso'.repeat(5)} 1kg`,
  ]
  for (const nome of nomes) await produto(request, loja, nome, 9)

  // Tela baixa: o painel rola, e o botão continua à mão.
  await page.setViewportSize({ width: 340, height: 480 })
  await abrir(page, `/${loja.slug}`)
  for (const nome of nomes) {
    await page.getByRole('button', { name: `Ver detalhes de ${nome}` }).click()
    const painel = page.getByRole('dialog')
    const fechar = painel.getByRole('button', { name: 'Fechar' })
    await expect(painel.getByRole('heading', { name: nome }).first()).toBeVisible()
    // O painel abre crescendo: só mede depois que ele para.
    await expect
      .poll(async () => (await fechar.boundingBox())?.width ?? 0)
      .toBeGreaterThanOrEqual(44)
    const titulo = await painel.getByRole('heading', { name: nome }).first().boundingBox()
    const botao = await fechar.boundingBox()
    expect((titulo?.x ?? 0) + (titulo?.width ?? 0)).toBeLessThanOrEqual(botao?.x ?? 0)

    await painel.evaluate((elemento) => elemento.scrollTo(0, elemento.scrollHeight))
    await expect(fechar).toBeInViewport({ ratio: 1 })
    // O clique de verdade falha se algo estiver por cima do botão.
    await fechar.click()
    await expect(painel).toHaveCount(0)
  }
})
