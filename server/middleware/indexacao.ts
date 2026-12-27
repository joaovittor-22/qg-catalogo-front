import { isIndexable } from '~~/server/utils/indexing'

/** Páginas que não são para o buscador; arquivo (com ponto no nome) não é página. */
export default defineEventHandler((event) => {
  const path = event.path.split('?')[0] ?? ''
  if (path.startsWith('/_') || /\.\w+$/.test(path)) return
  if (!isIndexable(event.path)) setResponseHeader(event, 'x-robots-tag', 'noindex')
})
