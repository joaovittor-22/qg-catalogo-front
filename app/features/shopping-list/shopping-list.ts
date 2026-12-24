import type { components } from '../../../shared/api/generated/schema'
import type { CartDraft } from '../cart/types'
import { draftOf } from '../cart/utils/cart'

export type ListRequest = components['schemas']['MontarListaRequest']
export type BuiltList = components['schemas']['ListaMontadaResponse']
export type BrandsFound = components['schemas']['MarcasResponse']
export type ListFocus = ListRequest['foco']
export type ListPriority = ListRequest['prioridade']
export type ListPart = ListRequest['partes'][number]
export type DurationUnit = 'dias' | 'semanas'

export interface ListForm {
  duration: number
  unit: DurationUnit
  people: number
  focus: ListFocus
  priority: ListPriority
  parts: ListPart[]
  brands: string[]
  budget?: number
  /** Dar a vez aos produtos das listas salvas e dos pedidos anteriores. */
  useKnown: boolean
}

interface Option<T> {
  value: T
  label: string
  hint: string
}

export const FOCUS_OPTIONS: Option<ListFocus>[] = [
  { value: 'EQUILIBRADO', label: 'Um pouco de tudo', hint: 'A compra comum da casa' },
  { value: 'SAUDAVEL', label: 'Saudável', hint: 'Mais frutas, verduras e integrais' },
  { value: 'GULOSEIMAS', label: 'Guloseimas', hint: 'Mais doces, salgadinhos e refrigerante' },
  { value: 'PRATICO', label: 'Prático', hint: 'Prontos, congelados e enlatados' },
]

// A loja não tem nota de qualidade: a descrição diz o que a escolha faz de verdade.
export const PRIORITY_OPTIONS: Option<ListPriority>[] = [
  { value: 'EQUILIBRIO', label: 'Equilíbrio', hint: 'Os mais vendidos, a preço comum' },
  { value: 'PRECO_BAIXO', label: 'Preço baixo', hint: 'O menor gasto em cada item' },
  { value: 'MARCAS_CONHECIDAS', label: 'Marca', hint: 'As marcas mais presentes na loja' },
  { value: 'QUALIDADE', label: 'Qualidade', hint: 'Linhas um pouco acima do preço comum' },
]

export const PART_OPTIONS: Array<{ value: ListPart; label: string }> = [
  { value: 'FRUTAS_E_VERDURAS', label: 'Frutas e verduras' },
  { value: 'CARNES_E_OVOS', label: 'Carnes e ovos' },
  { value: 'BASICOS', label: 'Arroz, feijão e básicos' },
  { value: 'MASSAS_E_MOLHOS', label: 'Massas e molhos' },
  { value: 'LATICINIOS_E_FRIOS', label: 'Leite, queijo e frios' },
  { value: 'CAFE_DA_MANHA', label: 'Café da manhã' },
  { value: 'CONGELADOS_E_PRONTOS', label: 'Congelados' },
  { value: 'DOCES_E_LANCHES', label: 'Doces e lanches' },
  { value: 'BEBIDAS', label: 'Bebidas' },
  { value: 'LIMPEZA', label: 'Limpeza' },
  { value: 'HIGIENE', label: 'Higiene' },
]

/** Os limites da API. */
export const MAX_DURATION: Record<DurationUnit, number> = { dias: 60, semanas: 8 }
export const MAX_PEOPLE = 20
export const MIN_BUDGET = 10
const MAX_BUDGET = 999_999
export const MAX_BRANDS = 20
/** O carrinho não passa disso por item. */
const MAX_QUANTITY = 99

export function defaultListForm(): ListForm {
  return {
    duration: 1,
    unit: 'semanas',
    people: 2,
    focus: 'EQUILIBRADO',
    priority: 'EQUILIBRIO',
    parts: PART_OPTIONS.map((part) => part.value),
    brands: [],
    budget: undefined,
    useKnown: true,
  }
}

export function listFormError(form: ListForm): string | undefined {
  if (!form.parts.length) return 'Escolha pelo menos uma categoria.'
  if (form.budget && (form.budget < MIN_BUDGET || form.budget > MAX_BUDGET))
    return `O orçamento começa em R$ ${MIN_BUDGET}. Deixe vazio para não limitar.`
  return undefined
}

export function toListRequest(form: ListForm, known: number[] = []): ListRequest {
  return {
    dias: form.unit === 'semanas' ? form.duration * 7 : form.duration,
    pessoas: form.people,
    foco: form.focus,
    prioridade: form.priority,
    partes: form.parts,
    marcas: form.brands.length ? form.brands : undefined,
    orcamento: form.budget || undefined,
    conhecidos: form.useKnown && known.length ? known : undefined,
  }
}

export function toCartDrafts(list: BuiltList): CartDraft[] {
  return (list.itens ?? []).flatMap(({ produto, quantidade }) =>
    produto?.id === undefined
      ? []
      : [draftOf(produto, Math.min(MAX_QUANTITY, Math.max(1, quantidade ?? 1)))],
  )
}

/** O que o carrinho conta sobre a lista que acabou de chegar. */
export interface ListSummary {
  storeSlug: string
  title: string
  total: number
  items: number
  notes: string[]
  /** De onde a lista veio: o formulário ou as listas salvas. */
  link: { to: string; label: string }
}

export function summarizeList(storeSlug: string, form: ListForm, list: BuiltList): ListSummary {
  const items = list.itens ?? []
  const perishable = items.filter((item) => item.duraDias)
  const notes: string[] = []
  if (list.jaComprados)
    notes.push(
      `${plural(list.jaComprados, 'produto veio', 'produtos vieram')} das suas listas e pedidos anteriores.`,
    )
  if (perishable.length)
    notes.push(
      `Só para o começo do período, para não estragar: ${shortList(perishable.map((item) => item.produto?.nome ?? ''))}. Compre mais depois.`,
    )
  if (list.ficouDeFora?.length)
    notes.push(`Não coube no orçamento: ${shortList(list.ficouDeFora)}.`)
  if (list.talvezTenha?.length)
    notes.push(
      `Um pacote duraria muito além do período: ${shortList(list.talvezTenha)}. Inclua se não tiver em casa.`,
    )
  if (list.marcasNaoEncontradas?.length)
    notes.push(`A loja não vende: ${shortList(list.marcasNaoEncontradas)}.`)
  return {
    storeSlug,
    title: `Lista para ${plural(form.people, 'pessoa', 'pessoas')} por ${
      form.unit === 'semanas'
        ? plural(form.duration, 'semana', 'semanas')
        : plural(form.duration, 'dia', 'dias')
    }`,
    total: list.total ?? 0,
    items: items.length,
    notes,
    link: { to: `/${storeSlug}/lista`, label: 'Mudar as respostas' },
  }
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

const SHOWN = 6
/** "Sal, Vinagre e mais 3" */
export function shortList(names: string[]): string {
  if (names.length > SHOWN)
    return `${names.slice(0, SHOWN - 1).join(', ')} e mais ${names.length - SHOWN + 1}`
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names.join('')
}
