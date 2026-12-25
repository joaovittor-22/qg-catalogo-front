import { expect, test } from '@playwright/test'
import { abrir, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

test('o nome do produto aparece uma vez, embaixo da foto, e o botão de fechar fica livre', async ({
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
    const titulo = painel.getByRole('heading', { name: nome })
    await expect(titulo).toHaveCount(1)
    await expect(titulo).toBeVisible()
    // O painel abre crescendo: só mede depois que ele para.
    await expect
      .poll(async () => (await fechar.boundingBox())?.width ?? 0)
      .toBeGreaterThanOrEqual(44)
    const botao = await fechar.boundingBox()
    expect((await titulo.boundingBox())?.y ?? 0).toBeGreaterThanOrEqual(
      (botao?.y ?? 0) + (botao?.height ?? 0),
    )

    await painel.evaluate((elemento) => elemento.scrollTo(0, elemento.scrollHeight))
    await expect(fechar).toBeInViewport({ ratio: 1 })
    // O clique de verdade falha se algo estiver por cima do botão.
    await fechar.click()
    await expect(painel).toHaveCount(0)
  }
})
