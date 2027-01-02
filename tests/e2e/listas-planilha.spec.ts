import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { abrir, apertar, chamar, lojaPronta, produto, semBack } from './support'

test.skip(semBack, 'Precisa da API (use scripts/e2e.sh)')

const listas = (page: Page) => page.getByTestId('lista-salva')

async function enviar(page: Page, name: string, conteudo: string | Buffer) {
  await page.getByTestId('arquivo-da-lista').setInputFiles({
    name,
    mimeType: 'text/csv',
    buffer: Buffer.from(conteudo),
  })
}

async function baixar(page: Page, botao: string | RegExp) {
  const espera = page.waitForEvent('download')
  await apertar(page.getByRole('button', { name: botao }))
  const arquivo = await espera
  return {
    nome: arquivo.suggestedFilename(),
    linhas: (await readFile(await arquivo.path(), 'utf8')).trim().split('\r\n'),
  }
}

test('exporta uma lista, as marcadas ou todas, e importa todas as do arquivo', async ({
  page,
  request,
}) => {
  const loja = await lojaPronta(request, 'planilha')
  await produto(request, loja, 'Arroz Tipo 1 5kg', 20)
  await produto(request, loja, 'Feijão Carioca 1kg', 8)
  await chamar(
    request,
    'POST',
    '/api/admin/produtos',
    {
      nome: 'Banana Prata',
      categoriaId: loja.categoriaId,
      preco: 6,
      ativo: true,
      unidadeVenda: 'KG',
      passo: 500,
    },
    loja.token,
  )

  // Do carrinho vazio, o botão leva às listas; lá, a planilha entra mesmo sem nenhuma lista.
  await abrir(page, `/${loja.slug}/carrinho`)
  await apertar(page.getByRole('link', { name: 'Listas salvas' }))
  await expect(page).toHaveURL(/\/listas$/)
  await expect(page.getByText('Nenhuma lista salva')).toBeVisible()
  await expect(page.getByTestId('planilha').getByRole('button', { name: /Exportar/ })).toHaveCount(
    0,
  )

  // Arquivo errado: diz o que fazer e não salva nada.
  await enviar(page, 'lista.xlsx', Buffer.from([0x50, 0x4b, 3, 4]))
  await expect(page.getByRole('alert')).toContainText('Salvar como')
  await enviar(page, 'nada.csv', 'Produto\nCaviar Beluga')
  await expect(page.getByRole('alert')).toContainText('Nenhum produto desta planilha')

  // Três listas num arquivo, com acento do Windows e um produto que a loja não tem.
  const csv = [
    'Lista;Produto;Quantidade;Unidade',
    'Mês;Arroz Tipo 1 5kg;2;',
    ';Feijão Carioca 1kg;3;',
    ';Caviar Beluga;1;',
    'Feira;Banana Prata;1,5;kg',
    'Festa;feijao carioca;1;',
  ].join('\r\n')
  await enviar(page, 'compras.csv', Buffer.from(csv, 'latin1'))
  const revisao = page.getByRole('dialog')
  const lidas = revisao.getByTestId('lista-da-planilha')
  await expect(revisao).toContainText('Confira as 3 listas')
  await expect(lidas).toHaveCount(3)
  await expect(lidas.nth(0)).toContainText('2 produtos, 1 que a loja não tem')
  await lidas.nth(0).getByText('Mês', { exact: true }).click()
  await expect(lidas.nth(0).getByTestId('fora-da-loja')).toContainText('Caviar Beluga')
  await expect(lidas.nth(2)).toContainText('1 para conferir')

  // Dois nomes iguais não passam; a lista que não interessa sai.
  await page.locator('#nome-da-importada-0').fill('Feira')
  await expect(revisao.getByRole('alert')).toContainText('mesmo nome')
  await expect(revisao.getByRole('button', { name: 'Salvar 3 listas' })).toBeDisabled()
  await page.locator('#nome-da-importada-0').fill('Compra do mês')
  await apertar(revisao.getByRole('button', { name: 'Não importar Festa' }))
  await apertar(revisao.getByRole('button', { name: 'Salvar 2 listas' }))
  await expect(page.getByText('Listas salvas neste aparelho')).toContainText('Compra do mês')
  await expect(listas(page)).toHaveCount(2)

  // Uma só, pela visualização dela.
  const mes = listas(page).filter({ hasText: 'Compra do mês' })
  await apertar(mes.getByRole('button', { name: 'Ver produtos' }))
  await expect(mes).toContainText('2× Arroz Tipo 1 5kg')
  const uma = await baixar(page, 'Exportar CSV')
  expect(uma.nome).toBe('compra-do-mes.csv')
  expect(uma.linhas).toHaveLength(3)
  expect(uma.linhas[1]).toMatch(/^Compra do mês;\d+;Arroz Tipo 1 5kg;2;un;;;.*;20,00;40,00$/)

  // As marcadas.
  await page.getByRole('checkbox', { name: 'Selecionar Feira para exportar' }).click()
  const marcada = await baixar(page, 'Exportar 1 selecionada')
  expect(marcada.linhas).toHaveLength(2)
  expect(marcada.linhas[1]).toMatch(/^Feira;\d+;Banana Prata;1,5;kg;/)

  // Todas; e o arquivo devolve as duas listas depois de apagadas.
  const todas = await baixar(page, 'Exportar todas (2)')
  expect(todas.nome).toBe('listas-salvas.csv')
  expect(todas.linhas).toHaveLength(4)
  for (const nome of ['Compra do mês', 'Feira']) {
    await apertar(page.getByRole('button', { name: `Apagar ${nome}` }))
    await apertar(page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }))
  }
  await expect(page.getByText('Nenhuma lista salva')).toBeVisible()
  await enviar(page, todas.nome, todas.linhas.join('\r\n'))
  await expect(lidas).toHaveCount(2)
  await expect(revisao).not.toContainText('para conferir')
  await apertar(revisao.getByRole('button', { name: 'Salvar 2 listas' }))
  await expect(listas(page)).toHaveCount(2)

  // Guardadas no aparelho; "Mandar para o carrinho" leva os produtos.
  await abrir(page, `/${loja.slug}/listas`)
  await expect(listas(page)).toHaveCount(2)
  await apertar(
    listas(page)
      .filter({ hasText: 'Compra do mês' })
      .getByRole('button', { name: 'Mandar para o carrinho' }),
  )
  await expect(page).toHaveURL(/\/carrinho$/)
  await expect(page.getByRole('article')).toHaveCount(2)
  await expect(page.getByRole('link', { name: 'Listas salvas', exact: true })).toBeVisible()
})
