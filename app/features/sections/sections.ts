import type { components } from '../../../shared/api/generated/schema'

export type StoreSectionConfig = components['schemas']['SecaoDaLojaResponse']
export type SectionRequest = components['schemas']['SecaoRequest']

/** Uma linha do editor; `id` só identifica a linha na tela (a seção nova ainda não tem chave). */
export interface EditableSection {
  id: string
  chave?: string
  tipo: NonNullable<StoreSectionConfig['tipo']>
  titulo: string
  busca?: string
  periodo?: string
  ativo: boolean
  icone: boolean
  iconeUrl?: string
}

export const MAX_TITLE = 40
export const MAX_CUSTOM_SECTIONS = 20

export function toEditable(sections: StoreSectionConfig[]): EditableSection[] {
  return sections.map((section) => ({
    ...section,
    id: section.chave ?? '',
    tipo: section.tipo ?? 'TEMA',
    titulo: section.titulo ?? '',
    ativo: section.ativo ?? false,
    icone: section.icone ?? false,
  }))
}

export function toRequest(sections: EditableSection[]): SectionRequest[] {
  return sections.map(({ chave, tipo, titulo, busca, ativo, icone }) => ({
    chave,
    titulo: titulo.trim(),
    busca: tipo === 'BUSCA' ? busca?.trim() : undefined,
    ativo,
    icone,
  }))
}

/** Troca a seção de lugar com a vizinha. */
export function moveSection(
  sections: EditableSection[],
  index: number,
  step: -1 | 1,
): EditableSection[] {
  const target = index + step
  const moved = [...sections]
  const [from, to] = [moved[index], moved[target]]
  if (!from || !to) return sections
  moved[index] = to
  moved[target] = from
  return moved
}

/** O que impede de salvar, em palavras; vazio quando está tudo certo. */
export function sectionsProblem(sections: EditableSection[]): string {
  return sections.some((section) => !section.titulo.trim())
    ? 'Dê um nome a todas as seções da página inicial.'
    : ''
}

/** De onde vêm os produtos, para o lojista entender por que a seção aparece ou não. */
export function describeSection(section: EditableSection): string {
  switch (section.tipo) {
    case 'OFERTA':
      return 'Produtos com preço promocional'
    case 'EPOCA':
      return `Só de ${section.periodo}`
    case 'CATEGORIA':
      return 'Categoria da loja'
    case 'BUSCA':
      return `Busca por “${section.busca}”`
    default:
      return 'Categorias deste tema'
  }
}
