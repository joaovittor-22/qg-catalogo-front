import type { components } from '../../../shared/api/generated/schema'
import { additionMark } from '../../../shared/order-history'
import type { MissingPreference } from '../cart/types'
import { lineTotal, productQuantity } from '../cart/utils/cart'
import { amountIn, fromAmount, measureOf, type AmountUnit } from '../products/utils/measure'
import type { Product } from '../storefront/types'
import { MAX_LIST_LINES, MAX_LIST_NAME, type CurrentList, type SavedLine } from './saved-lists'

/** O Excel em português separa por ";" e usa vírgula no decimal; a marca no começo guarda os acentos. */
const BOM = '\uFEFF'
const HEADER = [
  'Lista',
  'Código',
  'Produto',
  'Quantidade',
  'Unidade',
  'Adicionais',
  'Observação',
  'Se faltar',
  'Preço',
  'Total',
]
const MAX_QUANTITY = 999
const MAX_NAME = 200
const MAX_NOTE = 500
/** Uma planilha costuma ter título ou data antes do cabeçalho. */
const HEADER_SEARCH = 10

/** Somando todas as listas de um arquivo. */
const MAX_SHEET_ROWS = 2000

type Field = 'list' | 'code' | 'name' | 'amount' | 'unit' | 'additions' | 'note' | 'missing'
const FIELD_NAMES: Record<Field, string[]> = {
  list: ['lista', 'listas', 'nome da lista'],
  code: ['codigo', 'cod', 'id'],
  name: ['produto', 'produtos', 'nome', 'nome do produto', 'item', 'itens', 'descricao'],
  amount: ['quantidade', 'quantidades', 'qtd', 'qtde', 'quant'],
  unit: ['unidade', 'un', 'und', 'medida'],
  additions: ['adicionais', 'adicional'],
  note: ['observacao', 'observacoes', 'obs'],
  missing: ['se faltar'],
}
const UNITS: Record<string, AmountUnit> = {
  kg: 'kg',
  quilo: 'kg',
  quilos: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  g: 'g',
  gr: 'g',
  grama: 'g',
  gramas: 'g',
  l: 'L',
  lt: 'L',
  litro: 'L',
  litros: 'L',
  ml: 'ml',
  m: 'm',
  metro: 'm',
  metros: 'm',
  cm: 'cm',
}

/** Uma linha da planilha que alguém importou. */
export interface SheetRow {
  /** Como está no arquivo, para a pessoa conferir. */
  text: string
  code?: number
  name?: string
  amount?: number
  unit?: AmountUnit
  additions: string[]
  note?: string
  missingPreference?: MissingPreference
}

/** Uma das listas do arquivo; sem nome quando ele não tem a coluna "Lista". */
export interface SheetList {
  name?: string
  rows: SheetRow[]
}

export interface Sheet {
  lists: SheetList[]
  /** Linhas que passaram do máximo de uma lista ou do arquivo. */
  leftOut: number
}

function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

// ---------------------------------------------------------------- exportar

/** Nome de produto é texto da loja: começando com "=", a planilha o rodaria como fórmula. */
function cell(value: string | number): string {
  const text =
    typeof value === 'number'
      ? value.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 3 })
      : value.replace(/^(?=[=+\-@\t\r])/, "'")
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function toFile(rows: Array<Array<string | number>>): string {
  return BOM + [HEADER, ...rows].map((row) => `${row.map(cell).join(';')}\r\n`).join('')
}

/** As listas num arquivo só, cada produto com o nome da lista dele e o preço de hoje. */
export function listsToCsv(lists: Array<{ name: string; current: CurrentList }>): string {
  return toFile(
    lists.flatMap(({ name, current }) => listRows(current).map((cells) => [name, ...cells])),
  )
}

/** O que saiu da loja vai sem preço; sem nome, não há o que escrever. */
function listRows({ drafts, missing }: CurrentList): Array<Array<string | number>> {
  return [
    ...drafts.map((draft) => {
      const { amount, unit } = amountIn(draft.quantity, draft.measure)
      return [
        draft.productId,
        draft.name,
        amount,
        unit ?? 'un',
        draft.additions.map((addition) => addition.name).join(' + '),
        draft.note,
        draft.missingPreference === 'reembolsar' ? 'Reembolsar' : 'Trocar por parecido',
        draft.unitPrice.toFixed(2).replace('.', ','),
        lineTotal(draft, productQuantity(drafts, draft.productId)).toFixed(2).replace('.', ','),
      ]
    }),
    ...missing.flatMap((line) =>
      line.name ? [[line.productId, line.name, line.step ? '' : line.quantity]] : [],
    ),
  ]
}

/** Um arquivo de exemplo, para quem vai escrever a lista do zero. */
export function sampleCsv(): string {
  return toFile([
    ['Compra do mês', '', 'Arroz 5kg', 2],
    ['Compra do mês', '', 'Café 500g', 1, 'un', '', 'Torrado e moído'],
    ['Feira', '', 'Banana prata', 1.5, 'kg'],
  ])
}

// ---------------------------------------------------------------- importar

export type FileProblem = 'excel' | 'vazio'

/** O Excel salva CSV em UTF-8, no formato antigo do Windows ou em UTF-16. */
export function decodeSheet(bytes: Uint8Array): { text: string } | { problem: FileProblem } {
  const [first, second] = bytes
  // Arquivo do Excel: .xlsx é um zip ("PK"), e .xls é o formato antigo dele.
  if ((first === 0x50 && second === 0x4b) || (first === 0xd0 && second === 0xcf))
    return { problem: 'excel' }
  if (!bytes.length) return { problem: 'vazio' }
  if (first === 0xff && second === 0xfe) return { text: new TextDecoder('utf-16le').decode(bytes) }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  } catch {
    return { text: new TextDecoder('windows-1252').decode(bytes) }
  }
}

/** O que separa o cabeçalho; sem cabeçalho, o primeiro que aparecer no começo do arquivo. */
function separatorOf(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, HEADER_SEARCH)
  const used = [';', '\t', ','].filter((mark) => lines.some((line) => line.includes(mark)))
  const ofHeader = used.find((mark) =>
    lines.some((line) => line.includes(mark) && readHeader(line.replaceAll('"', '').split(mark))),
  )
  return ofHeader ?? used[0] ?? ','
}

/** As células do CSV: entre aspas, o separador e a quebra de linha fazem parte do texto. */
function readCells(source: string): string[][] {
  let text = source.replace(/^\uFEFF/, '')
  const declared = /^sep=(.)\r?\n/i.exec(text)
  if (declared) text = text.slice(declared[0].length)
  const separator = declared?.[1] ?? separatorOf(text)
  const rows: string[][] = []
  let row: string[] = []
  let value = ''
  let quoted = false
  for (let index = 0; index < text.length; index++) {
    const letter = text[index]
    if (quoted) {
      if (letter !== '"') value += letter
      else if (text[index + 1] === '"') value += text[++index]
      else quoted = false
    } else if (letter === '"' && !value.trim()) {
      quoted = true
      value = ''
    } else if (letter === separator) {
      row.push(value)
      value = ''
    } else if (letter === '\n') {
      rows.push([...row, value])
      row = []
      value = ''
    } else value += letter
  }
  rows.push([...row, value])
  return rows.map((cells) =>
    cells.map((text) =>
      text
        .trim()
        .replace(/^'(?=[=+\-@])/, '')
        .trim(),
    ),
  )
}

/** "1,5", "1.5", "1.234,5" e, na mesma célula, "2 kg". */
export function readAmount(text: string): { amount?: number; unit?: AmountUnit } {
  const found = /^([\d.,]+)\s*([a-zà-ú]*)\.?$/i.exec(text.trim())
  if (!found?.[1]) return {}
  const number = found[1].includes(',')
    ? found[1].replaceAll('.', '').replace(',', '.')
    : found[1].replace(/\.(?=\d{3}(\D|$))/g, '')
  const amount = Number(number)
  return Number.isFinite(amount) ? { amount, unit: UNITS[plain(found[2] ?? '')] } : {}
}

function readHeader(cells: string[]): Partial<Record<Field, number>> | undefined {
  const columns: Partial<Record<Field, number>> = {}
  cells.forEach((text, index) => {
    const field = (Object.keys(FIELD_NAMES) as Field[]).find((name) =>
      FIELD_NAMES[name].includes(plain(text)),
    )
    if (field) columns[field] ??= index
  })
  return columns.name !== undefined || columns.code !== undefined ? columns : undefined
}

function readRow(cells: string[], columns: Partial<Record<Field, number>>): SheetRow | undefined {
  const at = (field: Field) => cells[columns[field] ?? -1] ?? ''
  const code = /^\d{1,15}$/.test(at('code')) ? Number(at('code')) : undefined
  const name = at('name').slice(0, MAX_NAME) || undefined
  if (!code && !name) return undefined
  const { amount, unit } = readAmount(at('amount'))
  if (amount === 0) return undefined // zerou a quantidade: não quer desta vez
  const missing = plain(at('missing'))
  return {
    text: [name ?? `Código ${code}`, [at('amount'), at('unit')].filter(Boolean).join(' ')]
      .filter(Boolean)
      .join(' · '),
    code: code || undefined,
    name,
    amount,
    unit: UNITS[plain(at('unit'))] ?? unit,
    additions: at('additions').split(' + ').filter(Boolean),
    note: at('note').slice(0, MAX_NOTE) || undefined,
    missingPreference: /parecid|similar|troc/.test(missing)
      ? 'similar'
      : missing.startsWith('reembols')
        ? 'reembolsar'
        : undefined,
  }
}

/** Sem cabeçalho: o primeiro texto da linha é o produto, e o primeiro número, a quantidade. */
function guessRow(cells: string[]): SheetRow | undefined {
  const isAmount = (text: string) => readAmount(text).amount !== undefined
  const name = cells.findIndex((text) => text && !isAmount(text))
  const amount = cells.findIndex(isAmount)
  return name < 0 ? undefined : readRow(cells, { name, amount: amount < 0 ? undefined : amount })
}

export function readSheet(text: string): Sheet {
  const lines = readCells(text).filter((cells) => cells.some(Boolean))
  const headers = lines.slice(0, HEADER_SEARCH).map(readHeader)
  const headerAt = headers.findIndex(Boolean)
  const columns = headers[headerAt]
  const lists = new Map<string, SheetList>()
  let current: string | undefined
  let kept = 0
  let leftOut = 0
  for (const cells of lines.slice(headerAt + 1)) {
    // O nome da lista costuma vir só na primeira linha dela: as de baixo são da mesma.
    current = cells[columns?.list ?? -1]?.slice(0, MAX_LIST_NAME) || current
    const row = columns ? readRow(cells, columns) : guessRow(cells)
    if (!row) continue
    const key = current?.toLowerCase() ?? ''
    const list = lists.get(key) ?? { name: current, rows: [] }
    if (list.rows.length >= MAX_LIST_LINES || kept >= MAX_SHEET_ROWS) {
      leftOut++
      continue
    }
    lists.set(key, list)
    list.rows.push(row)
    kept++
  }
  return { lists: [...lists.values()], leftOut }
}

/** Um produto achado na loja para uma linha da planilha. */
export interface SheetMatch {
  row: SheetRow
  product: Product
  quantity: number
  /** O nome ou a quantidade não bateram certinho: a pessoa confere antes de salvar. */
  doubtful: boolean
}

export interface SheetResult {
  matches: SheetMatch[]
  notFound: SheetRow[]
}

export function matchRows(
  rows: SheetRow[],
  found: Array<components['schemas']['ProdutoAchadoResponse'] | undefined>,
): SheetResult {
  const result: SheetResult = { matches: [], notFound: [] }
  rows.forEach((row, index) => {
    const { produto, certo } = found[index] ?? {}
    if (!produto?.id) {
      result.notFound.push(row)
      return
    }
    const { quantity, exact } = fromAmount(row.amount ?? 1, row.unit, measureOf(produto))
    result.matches.push({
      row,
      product: produto,
      quantity: Math.min(quantity, MAX_QUANTITY),
      doubtful: !certo || !exact || quantity > MAX_QUANTITY,
    })
  })
  return result
}

export function toSavedLines(matches: SheetMatch[]): SavedLine[] {
  return matches.map(({ row, product, quantity }) => ({
    productId: product.id ?? 0,
    name: product.nome,
    quantity,
    step: measureOf(product).step,
    additions: row.additions.map(additionMark),
    note: row.note,
    missingPreference: row.missingPreference,
  }))
}
