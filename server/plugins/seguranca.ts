import { randomBytes } from 'node:crypto'
import { contentSecurityPolicy, withNonce } from '~~/server/utils/csp'

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:response', (response) => {
    if (response.headers) delete response.headers['x-powered-by']
  })
  // No desenvolvimento, o Vite injeta scripts e estilos sem nonce.
  if (import.meta.dev) return
  nitro.hooks.hook('render:html', (html, { event }) => {
    const nonce = randomBytes(16).toString('base64')
    // O corpo (html.body) fica de fora: ele é o que mostra texto de loja e de cliente.
    html.head = html.head.map((chunk) => withNonce(chunk, nonce))
    html.bodyPrepend = html.bodyPrepend.map((chunk) => withNonce(chunk, nonce))
    html.bodyAppend = html.bodyAppend.map((chunk) => withNonce(chunk, nonce))
    const { mapTilesUrl, mapGlyphsUrl } = useRuntimeConfig(event).public
    setResponseHeader(
      event,
      'content-security-policy',
      contentSecurityPolicy(nonce, [mapTilesUrl, mapGlyphsUrl]),
    )
  })
})
