import { movedStorePath } from '~~/shared/moved-stores'

/** Link antigo de uma loja que mudou de endereço: leva para o atual. */
export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  const path = movedStorePath(event.path)
  if (path) return sendRedirect(event, path, 301)
})
