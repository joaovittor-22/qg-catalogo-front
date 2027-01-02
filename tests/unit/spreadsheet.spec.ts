import { describe, expect, it } from 'vitest'
import { amountIn, fromAmount, type Measure } from '../../app/features/products/utils/measure'
import {
  MAX_LIST_LINES,
  MAX_SAVED_LISTS,
  refreshList,
  saveProblem,
  withLists,
  type SavedLine,
  type SavedList,
} from '../../app/features/saved-lists/saved-lists'
import {
  decodeSheet,
  listsToCsv,
  matchRows,
  readAmount,
  readSheet,
  sampleCsv,
  toSavedLines,
} from '../../app/features/saved-lists/spreadsheet'
import type { Product } from '../../app/features/storefront/types'
import { additionMark } from '../../shared/order-history'

const now = new Date('2027-01-01T12:00:00Z')
const kilo: Measure = { unit: 'KG', step: 500 }
const arroz: Product = { id: 1, nome: 'Arroz 5kg', preco: 20 }
const banana: Product = { id: 2, nome: 'Banana prata', preco: 8, unidadeVenda: 'KG', passo: 500 }
const pizza: Product = {
  id: 3,
  nome: 'Pizza "da casa"; grande',
  preco: 40,
  adicionais: [
    { id: 7, nome: 'Borda', preco: 5 },
    { id: 8, nome: 'Azeitona', preco: 2 },
  ],
}

const line = (productId: number, extra: Partial<SavedLine> = {}): SavedLine => ({
  productId,
  quantity: 1,
  additions: [],
  ...extra,
})
const listOf = (name: string, lines: SavedLine[]): SavedList => ({
  id: name,
  name,
  savedAt: now.toISOString(),
  source: 'manual',
  lines,
})
const csvOf = (...lists: SavedList[]) =>
  listsToCsv(
    lists.map((list) => ({
      name: list.name,
      current: refreshList(list, [arroz, banana, pizza]),
    })),
  )
const bytes = (...values: number[]) => new Uint8Array(values)
const rowsOf = (text: string) => readSheet(text).lists.flatMap((list) => list.rows)

describe('exportar listas em CSV', () => {
  it('abre no Excel em português: marca de acentos, ponto e vírgula e vírgula no decimal', () => {
    const csv = csvOf(
      listOf('Mês', [line(1, { quantity: 2 })]),
      listOf('Feira', [line(2, { quantity: 3, step: 500 })]),
    )
    expect(csv.startsWith('\uFEFFLista;Código;Produto;Quantidade;Unidade;')).toBe(true)
    const lines = csv.split('\r\n')
    expect(lines[1]).toBe('Mês;1;Arroz 5kg;2;un;;;Reembolsar;20,00;40,00')
    expect(lines[2]).toBe('Feira;2;Banana prata;1,5;kg;;;Reembolsar;8,00;12,00')
    expect(lines).toHaveLength(4)
  })

  it('o que saiu da loja vai só com o nome', () => {
    const csv = csvOf(listOf('Mês', [line(99, { name: 'Sumiu', quantity: 4 }), line(98)]))
    expect(csv.split('\r\n').slice(1)).toEqual(['Mês;99;Sumiu;4', ''])
  })

  it('nome que começa como fórmula não roda na planilha, e volta igual', () => {
    const csv = csvOf(listOf('=SOMA(A1)', [line(99, { name: '+55 @loja' })]))
    expect(csv).toContain("'=SOMA(A1);99;'+55 @loja;1")
    const [list] = readSheet(csv).lists
    expect(list?.name).toBe('=SOMA(A1)')
    expect(list?.rows[0]?.name).toBe('+55 @loja')
  })

  it('exportar e importar devolve as mesmas listas', () => {
    const lists = [
      listOf('Mês', [
        line(1, { quantity: 2, missingPreference: 'similar' }),
        line(3, {
          additions: [additionMark('Borda'), additionMark('Azeitona')],
          note: 'Bem passada;\ncom "carinho"',
          missingPreference: 'reembolsar',
        }),
      ]),
      listOf('Feira', [line(2, { quantity: 3, step: 500, missingPreference: 'similar' })]),
    ]
    const sheet = readSheet(csvOf(...lists))
    expect(sheet.leftOut).toBe(0)
    const byId = new Map([arroz, banana, pizza].map((product) => [product.id, product]))
    const back = sheet.lists.map(({ name, rows }) => {
      const found = rows.map((row) => ({ produto: byId.get(row.code), certo: true }))
      const { matches, notFound } = matchRows(rows, found)
      expect(notFound).toEqual([])
      expect(matches.some((match) => match.doubtful)).toBe(false)
      return listOf(name ?? '', toSavedLines(matches))
    })
    expect(back).toMatchObject(lists)
  })

  it('o modelo para baixar é lido pela própria importação', () => {
    const { lists } = readSheet(sampleCsv())
    expect(lists.map((list) => [list.name, list.rows.length])).toEqual([
      ['Compra do mês', 2],
      ['Feira', 1],
    ])
    expect(lists[1]?.rows[0]).toMatchObject({ name: 'Banana prata', amount: 1.5, unit: 'kg' })
  })
})

describe('importar uma planilha', () => {
  it.each([
    ['ponto e vírgula', 'Produto;Quantidade\nArroz;2'],
    ['vírgula', 'Produto,Quantidade\nArroz,2'],
    ['tabulação', 'Produto\tQuantidade\nArroz\t2'],
    ['separador declarado', 'sep=|\nProduto|Quantidade\nArroz|2'],
    ['fim de linha do Windows', 'Produto;Quantidade\r\nArroz;2\r\n'],
    ['outros nomes de coluna', 'QTD;Descrição\n2;Arroz'],
    ['título antes do cabeçalho', 'Minha compra\n\nProduto;Quantidade\nArroz;2'],
    [
      'cabeçalho entre aspas e vírgula no título',
      'Compra, janeiro\n"Produto";"Quantidade"\nArroz;2',
    ],
    ['ponto e vírgula só no título', 'Feira; mês\nProduto,Quantidade\nArroz,2'],
    ['sem cabeçalho', 'Arroz;2'],
    ['sem cabeçalho, quantidade antes', '2;Arroz'],
  ])('lê com %s', (_, text) => {
    expect(rowsOf(text)).toMatchObject([{ name: 'Arroz', amount: 2 }])
  })

  it('aspas guardam o separador, a quebra de linha e as próprias aspas', () => {
    expect(rowsOf('Produto;Obs\n"Pão ""francês""; 50g";"linha 1\nlinha 2"')).toMatchObject([
      { name: 'Pão "francês"; 50g', note: 'linha 1\nlinha 2' },
    ])
  })

  it('traz todas as listas; a célula vazia é da lista de cima, e linhas separadas se juntam', () => {
    const { lists } = readSheet(
      'Lista;Produto\nMês;Arroz\n;Feijão\nFeira;Banana\nmês;Café\nFeira;Alface',
    )
    expect(lists.map((list) => [list.name, list.rows.map((row) => row.name)])).toEqual([
      ['Mês', ['Arroz', 'Feijão', 'Café']],
      ['Feira', ['Banana', 'Alface']],
    ])
  })

  it('sem a coluna "Lista", é uma lista só, sem nome', () => {
    const { lists } = readSheet('Produto\nArroz\nFeijão')
    expect(lists).toHaveLength(1)
    expect(lists[0]?.name).toBeUndefined()
  })

  it('pula linha vazia e quantidade zero', () => {
    expect(rowsOf('Produto;Qtd\nArroz;0\n;\n;3\nCafé;').map((row) => row.name)).toEqual(['Café'])
  })

  it('diz quantas linhas passaram do máximo da lista e do arquivo', () => {
    const rows = (list: string, count: number) =>
      Array.from({ length: count }, (_, index) => `${list};Item ${index}`).join('\n')
    const one = readSheet(`Lista;Produto\n${rows('A', MAX_LIST_LINES + 3)}\n${rows('B', 2)}`)
    expect(one.leftOut).toBe(3)
    expect(one.lists.map((list) => list.rows.length)).toEqual([MAX_LIST_LINES, 2])
    const many = Array.from({ length: 11 }, (_, index) => rows(`L${index}`, 200)).join('\n')
    const full = readSheet(`Lista;Produto\n${many}`)
    expect(full.leftOut).toBe(200)
    expect(full.lists).toHaveLength(10)
  })

  it('lê a quantidade do jeito que se escreve aqui', () => {
    expect(readAmount('1,5')).toEqual({ amount: 1.5, unit: undefined })
    expect(readAmount('1.5')).toEqual({ amount: 1.5, unit: undefined })
    expect(readAmount('1.234,5').amount).toBe(1234.5)
    expect(readAmount('2 kg')).toEqual({ amount: 2, unit: 'kg' })
    expect(readAmount('300g')).toEqual({ amount: 300, unit: 'g' })
    expect(readAmount('uma dúzia')).toEqual({})
    expect(readAmount('')).toEqual({})
  })

  it('entende os formatos em que o Excel salva, e avisa quando não é CSV', () => {
    const text = 'Produto\nFeijão'
    expect(decodeSheet(new TextEncoder().encode(text))).toEqual({ text })
    const windows = bytes(...[...text].map((letter) => letter.charCodeAt(0)))
    expect(decodeSheet(windows)).toEqual({ text })
    const utf16 = [...`\uFEFF${text}`].flatMap((letter) => {
      const code = letter.charCodeAt(0)
      return [code & 0xff, code >> 8]
    })
    expect(decodeSheet(bytes(...utf16))).toEqual({ text })
    expect(decodeSheet(bytes(0x50, 0x4b, 3, 4))).toEqual({ problem: 'excel' })
    expect(decodeSheet(bytes(0xd0, 0xcf, 0x11, 0xe0))).toEqual({ problem: 'excel' })
    expect(decodeSheet(bytes())).toEqual({ problem: 'vazio' })
  })
})

describe('produtos da planilha', () => {
  it('separa o certo, o que precisa conferir e o que a loja não tem', () => {
    const rows = rowsOf('Produto;Qtd\nArroz 5kg;2\nbanana;1,2\nCaviar;1\nArroz 5kg;5000')
    const { matches, notFound } = matchRows(rows, [
      { produto: arroz, certo: true },
      { produto: banana, certo: false },
      {},
      { produto: arroz, certo: true },
    ])
    expect(matches.map(({ quantity, doubtful }) => [quantity, doubtful])).toEqual([
      [2, false],
      [2, true],
      [999, true],
    ])
    expect(notFound.map((row) => row.name)).toEqual(['Caviar'])
  })

  it('converte a quantidade escrita em toques, e diz quando arredondou ou supôs', () => {
    expect(amountIn(3, kilo)).toEqual({ amount: 1.5, unit: 'kg' })
    expect(amountIn(3, { unit: 'UNIDADE' })).toEqual({ amount: 3 })
    expect(fromAmount(1.5, 'kg', kilo)).toEqual({ quantity: 3, exact: true })
    expect(fromAmount(500, 'g', kilo)).toEqual({ quantity: 1, exact: true })
    expect(fromAmount(700, 'g', kilo)).toEqual({ quantity: 1, exact: false })
    expect(fromAmount(2, undefined, kilo)).toEqual({ quantity: 4, exact: false })
    expect(fromAmount(300, undefined, { unit: 'CEM_GRAMAS', step: 100 })).toEqual({
      quantity: 3,
      exact: false,
    })
    expect(fromAmount(2, undefined, { unit: 'UNIDADE' })).toEqual({ quantity: 2, exact: true })
    expect(fromAmount(1.5, undefined, { unit: 'UNIDADE' })).toEqual({ quantity: 2, exact: false })
    expect(fromAmount(2, 'kg', { unit: 'UNIDADE' })).toEqual({ quantity: 1, exact: false })
  })
})

describe('salvar as listas importadas', () => {
  const added = (...names: string[]) => names.map((name) => ({ name, lines: [line(1)] }))

  it('entram na ordem do arquivo, acima das antigas, cada uma com o seu código', () => {
    const lists = withLists([listOf('Velha', [line(2)])], added('Mês', 'Feira'), now) ?? []
    expect(lists.map((list) => list.name)).toEqual(['Mês', 'Feira', 'Velha'])
    expect(new Set(lists.map((list) => list.id)).size).toBe(3)
  })

  it('o mesmo nome troca a antiga e mantém o código dela', () => {
    const lists = withLists([listOf('Mês', [line(2)])], added('mês', 'Feira'), now) ?? []
    expect(lists.map((list) => list.name)).toEqual(['mês', 'Feira'])
    expect(lists[0]).toMatchObject({ id: 'Mês', lines: [{ productId: 1 }] })
  })

  it('não cabendo todas, não salva nenhuma', () => {
    const old = Array.from({ length: MAX_SAVED_LISTS - 1 }, (_, n) => listOf(`L${n}`, [line(1)]))
    expect(withLists(old, added('A'), now)).toHaveLength(MAX_SAVED_LISTS)
    expect(withLists(old, added('A', 'B'), now)).toBeUndefined()
    expect(saveProblem('full')).toContain('até 20 listas')
    expect(saveProblem('saved')).toBeUndefined()
  })
})
