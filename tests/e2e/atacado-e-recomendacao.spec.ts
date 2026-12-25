import { expect, test } from '@playwright/test'
import {
  abrir,
  apertar,
  chamar,
  entrar,
  janelasAbertas,
  lojaPronta,
  produto,
  semAbrirJanelas,
  semBack,
  tornarPublica,
} from './support'

/**
 * Preço de atacado (só em loja que vende), "Peça também" e "Sobre o produto" (nas duas): do cadastro
 * no painel ao pedido.
 */
test.skip(semBack, 'precisa do back local (E2E_API_URL)')

const INFORMACOES = 'Torra média, para coador.\nEmbalagem 500 g.'

test('o lojista cadastra o atacado, e a sacola e o pedido cobram pela quantidade', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(150_000)
  const loja = await lojaPronta(request, 'atacado')
  const cafe = await produto(request, loja, 'Café Torrado 500g', 14.31)
  await produto(request, loja, 'Açúcar Refinado 1kg', 5)

  await entrar(page, loja.email)
  await abrir(page, `/admin/produtos/${cafe}`)
  const salvar = page.getByRole('button', { name: 'Salvar produto' })
  await page.getByLabel('Preço de atacado').fill('13,30')
  await page.getByLabel('A partir de quantos').fill('3')
  await expect(page.getByText(/R\$\s13,30 a partir da 3ª un\./)).toBeVisible()
  await page.getByLabel('A partir de quantos').fill('')
  await apertar(salvar)
  await expect(page.getByText('a partir de quantas unidades ele vale')).toBeVisible()
  await page.getByLabel('A partir de quantos').fill('3')
  await page.getByLabel('Sobre o produto').fill(INFORMACOES)
  await apertar(salvar)
  await expect(page.getByText('Produto atualizado.')).toBeVisible()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.getByLabel('Preço de atacado')).toHaveValue(/13,30/)
  await expect(page.getByLabel('A partir de quantos')).toHaveValue('3')
  await expect(page.getByLabel('Sobre o produto')).toHaveValue(INFORMACOES)

  const aparelho = await browser.newContext()
  const cliente = await aparelho.newPage()
  await semAbrirJanelas(cliente)
  await abrir(cliente, `/${loja.slug}`)
  const cartao = cliente
    .getByRole('article')
    .filter({ has: cliente.getByRole('heading', { name: 'Café Torrado 500g' }) })
  await expect(cartao.getByTestId('atacado')).toContainText(
    /R\$\s14,31.*R\$\s13,30.*a partir da 3ª un\./,
  )

  // No painel, os dois preços; a conta muda ao chegar na terceira.
  await cliente.getByRole('button', { name: 'Ver detalhes de Café Torrado 500g' }).click()
  const painel = cliente.getByRole('dialog')
  await expect(painel.getByTestId('precos')).toContainText('Preço unitário')
  const mais = painel.getByRole('button', { name: 'Aumentar quantidade' })
  await mais.click()
  await expect(painel.getByRole('button', { name: /Adicionar · R\$\s28,62/ })).toBeVisible()
  await mais.click()
  await expect(painel.getByRole('button', { name: /Adicionar · R\$\s39,90/ })).toBeVisible()
  await painel.getByRole('button', { name: 'Diminuir quantidade' }).click()
  await painel.getByRole('button', { name: /Adicionar ·/ }).click()

  await abrir(cliente, `/${loja.slug}/carrinho`)
  const linha = cliente.getByRole('article').filter({ hasText: 'Café Torrado 500g' })
  await expect(linha.getByTestId('atacado-da-linha')).toHaveText(
    /Leve mais 1 un\. e pague R\$\s13,30 em cada/,
  )
  await linha.getByRole('button', { name: 'Aumentar quantidade' }).click()
  await expect(linha.getByTestId('atacado-da-linha')).toContainText('Preço de atacado')
  await expect(linha).toContainText(/R\$\s39,90/)

  await abrir(cliente, `/${loja.slug}/checkout`)
  await cliente.getByLabel('Nome').fill('Bia Cliente')
  await cliente.getByLabel('Telefone').fill('62981117777')
  await cliente.getByText('Retirada', { exact: true }).click()
  await cliente.getByText('Dinheiro', { exact: true }).click()
  await cliente.getByRole('button', { name: 'Continuar' }).click()
  await cliente.getByRole('button', { name: 'Revisar pedido' }).click()
  await cliente.getByRole('button', { name: 'Criar pedido e abrir WhatsApp' }).click()
  await expect(cliente).toHaveURL(/\/pedido\//)
  // Quem calcula o pedido é a API: o total tem de ser o mesmo da sacola.
  await expect(cliente.getByText(/R\$\s39,90/).first()).toBeVisible()
  expect((await janelasAbertas(cliente)).length).toBeGreaterThan(0)
  await aparelho.close()
})

for (const publica of [false, true]) {
  test(`loja ${publica ? 'pública, sem atacado' : 'privada'}: "Peça também" e "Sobre o produto"`, async ({
    page,
    request,
  }) => {
    test.setTimeout(90_000)
    const loja = await lojaPronta(request, publica ? 'junto-pub' : 'junto')
    const { id: cafe } = await chamar<{ id: number }>(
      request,
      'POST',
      '/api/admin/produtos',
      {
        nome: 'Café Torrado 500g',
        categoriaId: loja.categoriaId,
        preco: 14.31,
        precoAtacado: 13.3,
        atacadoMinimo: 3,
        informacoes: INFORMACOES,
        ativo: true,
      },
      loja.token,
    )
    await produto(request, loja, 'Açúcar Refinado 1kg', 5)
    await produto(request, loja, 'Filtro de Café 103', 6)
    if (publica) await tornarPublica(request, loja)

    await abrir(page, `/${loja.slug}`)
    await page.getByRole('button', { name: 'Ver detalhes de Café Torrado 500g' }).click()
    const painel = page.getByRole('dialog')
    await expect(painel.getByTestId('precos')).toHaveCount(publica ? 0 : 1)
    await expect(page.getByTestId('atacado')).toHaveCount(publica ? 0 : 1)
    await expect(painel.getByTestId('sobre-o-produto')).toContainText('Torra média, para coador.')
    const fileira = painel.getByTestId('peca-tambem')
    await expect(fileira.getByRole('heading', { level: 3 })).toHaveText([
      'Açúcar Refinado 1kg',
      'Filtro de Café 103',
    ])

    // O "+" da fileira põe na sacola sem fechar o que a pessoa está vendo.
    await fileira.getByRole('button', { name: 'Adicionar Açúcar Refinado 1kg' }).click()
    await expect(fileira.getByRole('status')).toHaveText(
      'Açúcar Refinado 1kg adicionado ao carrinho.',
    )
    await expect(painel.getByRole('heading', { level: 1 })).toHaveText('Café Torrado 500g')
    if (publica) {
      await fileira.getByRole('button', { name: 'Sobre o preço de Açúcar Refinado 1kg' }).click()
      await expect(page.getByTestId('dica-preco')).toContainText('Esta página não vende')
      await page.keyboard.press('Escape')
      await expect(page.getByTestId('dica-preco')).toHaveCount(0)
      await expect(painel).toBeVisible()
    }

    // Tocar no produto troca o painel e volta para o alto; sem texto cadastrado, a seção não existe.
    await fileira.getByRole('button', { name: 'Ver detalhes de Filtro de Café 103' }).click()
    await expect(painel.getByRole('heading', { level: 1 })).toHaveText('Filtro de Café 103')
    await expect.poll(() => painel.evaluate((elemento) => elemento.scrollTop)).toBe(0)
    await expect(painel.getByTestId('peca-tambem')).toContainText('Café Torrado 500g')
    await expect(painel.getByTestId('sobre-o-produto')).toHaveCount(0)

    // A página do produto (link compartilhado) mostra o mesmo.
    await abrir(page, `/${loja.slug}/produto/${cafe}`)
    await expect(page.getByTestId('sobre-o-produto')).toContainText('Embalagem 500 g.')
    await page
      .getByTestId('peca-tambem')
      .getByRole('button', { name: 'Ver detalhes de Açúcar Refinado 1kg' })
      .click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Açúcar Refinado 1kg')
  })
}

test('na loja pública o painel não oferece atacado', async ({ page, request }) => {
  const loja = await lojaPronta(request, 'at-pub')
  const cafe = await produto(request, loja, 'Café Torrado 500g', 14.31)
  await tornarPublica(request, loja)
  await entrar(page, loja.email)
  await abrir(page, `/admin/produtos/${cafe}`)
  await expect(page.getByLabel('Sobre o produto')).toBeVisible()
  await expect(page.getByLabel('Preço de atacado')).toHaveCount(0)
})
