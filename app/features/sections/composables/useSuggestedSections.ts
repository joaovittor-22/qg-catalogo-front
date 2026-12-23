import { toEditable, type EditableSection, type StoreSectionConfig } from '../sections'

/**
 * As seções sugeridas para uma loja nova, prontas para editar. Se a lista não carregar, fica
 * `undefined` e a loja nasce com as sugeridas do mesmo jeito: quem as põe é a API.
 */
export async function useSuggestedSections() {
  const { data } = await useFetch<StoreSectionConfig[]>('/api/auth/cadastro/secoes-sugeridas', {
    key: 'secoes-sugeridas',
  })
  return ref<EditableSection[] | undefined>(data.value?.length ? toEditable(data.value) : undefined)
}
