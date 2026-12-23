/** Origem de um endereço configurado (ex.: servidor do mapa), ou vazio se não for um endereço. */
function originOf(url: string): string {
  try {
    return new URL(url.replace(/[{}]/g, '')).origin
  } catch {
    return ''
  }
}

/**
 * Política de conteúdo da página: só roda script nosso (arquivo do site ou com o `nonce` deste
 * pedido). Um texto de loja ou de cliente que virasse HTML por engano não executaria nada.
 */
export function contentSecurityPolicy(nonce: string, mapUrls: string[]): string {
  const map = [...new Set(mapUrls.map(originOf).filter(Boolean))]
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "script-src-attr 'none'",
    // Atributo style="" é usado pelo Vue (larguras, posições); folha de estilo só nossa.
    `style-src-elem 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com",
    // As lojas podem usar imagens hospedadas em outros endereços.
    "img-src 'self' data: blob: https:",
    ["connect-src 'self'", ...map].join(' '),
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

/** Marca os scripts e estilos que o próprio Nuxt põe na página. */
export function withNonce(chunk: string, nonce: string): string {
  return chunk.replace(/<(script|style)(?=[\s>])/g, `<$1 nonce="${nonce}"`)
}
