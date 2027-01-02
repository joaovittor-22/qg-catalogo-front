import type { components } from '../../../../shared/api/generated/schema'
import { MAX_LIST_NAME } from '../saved-lists'
import { decodeSheet, matchRows, readSheet, type SheetResult, type SheetRow } from '../spreadsheet'

type Found = components['schemas']['ProdutoAchadoResponse']

const MAX_FILE_BYTES = 1_000_000
/** O limite da API por consulta. */
const BATCH = 200

/** Uma lista lida do arquivo, para a pessoa conferir antes de salvar. */
export interface ImportedList extends SheetResult {
  name: string
}

export interface ListImport {
  lists: ImportedList[]
  leftOut: number
}

/** Lê o CSV no aparelho e pergunta à loja quais são os produtos. */
export function useListImport(slug: string) {
  const reading = ref(false)
  const problem = ref<string>()
  const imported = shallowRef<ListImport>()

  /** O mesmo produto em várias listas é procurado uma vez só. */
  async function findProducts(rows: SheetRow[]): Promise<(row: SheetRow) => Found | undefined> {
    const keyOf = ({ code, name }: SheetRow) => `${code ?? ''}|${name?.toLowerCase() ?? ''}`
    const unique = [...new Map(rows.map((row) => [keyOf(row), row])).values()]
    const found = new Map<string, Found | undefined>()
    for (let start = 0; start < unique.length; start += BATCH) {
      const batch = unique.slice(start, start + BATCH)
      const body: components['schemas']['AcharProdutosRequest'] = {
        itens: batch.map(({ code, name }) => ({ codigo: code, nome: name })),
      }
      const answers = await $fetch<Found[]>(
        `/api/storefront/${encodeURIComponent(slug)}/products/match`,
        { method: 'POST', body },
      )
      batch.forEach((row, index) => found.set(keyOf(row), answers[index]))
    }
    return (row) => found.get(keyOf(row))
  }

  async function read(file: File): Promise<ListImport | string> {
    if (file.size > MAX_FILE_BYTES) return 'Este arquivo é grande demais. Use um de até 1 MB.'
    const decoded = decodeSheet(new Uint8Array(await file.arrayBuffer()))
    if ('problem' in decoded && decoded.problem === 'excel')
      return 'Este é um arquivo do Excel. Nele, escolha “Salvar como” e o tipo CSV. Depois importe o novo arquivo.'
    const { lists, leftOut } = readSheet('text' in decoded ? decoded.text : '')
    if (!lists.length)
      return 'Não achamos produtos neste arquivo. Ele precisa de uma coluna “Produto” com os nomes.'
    const answerTo = await findProducts(lists.flatMap((list) => list.rows))
    const fileName = file.name.replace(/\.[^.]*$/, '').trim()
    const results = lists.map(({ name, rows }) => ({
      name: name || fileName.slice(0, MAX_LIST_NAME) || 'Lista importada',
      ...matchRows(rows, rows.map(answerTo)),
    }))
    return results.some((list) => list.matches.length)
      ? { lists: results, leftOut }
      : 'Nenhum produto desta planilha está à venda nesta loja.'
  }

  async function open(file: File) {
    if (reading.value) return
    reading.value = true
    problem.value = undefined
    try {
      const answer = await read(file)
      if (typeof answer === 'string') problem.value = answer
      else imported.value = answer
    } catch (error) {
      const data = (error as { data?: { data?: { message?: string } } }).data
      problem.value = data?.data?.message ?? 'Não deu para ler a planilha agora. Tente de novo.'
    } finally {
      reading.value = false
    }
  }

  return { reading, problem, imported, open }
}
