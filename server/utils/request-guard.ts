/**
 * O navegador diz de que site veio o pedido. Escrita vinda de outro site é recusada, mesmo com o
 * cookie da sessão junto. Sem os cabeçalhos não é navegador, e o cookie não vai sozinho.
 */
export function isCrossSiteWrite(
  method: string,
  ownOrigin: string,
  headers: { origin?: string; fetchSite?: string },
): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return false
  if (headers.origin) return headers.origin !== ownOrigin
  return Boolean(headers.fetchSite && !['same-origin', 'none'].includes(headers.fetchSite))
}

/**
 * Caminho repassado à API com a sessão da pessoa: só segmentos simples. `..`, barra invertida e
 * caracteres codificados levariam o pedido para fora do prefixo (`/api/admin`, `/api/plataforma`).
 */
export function isSafeProxyPath(path: string): boolean {
  return path
    .split('/')
    .every((segment) => /^[\w.~-]+$/.test(segment) && segment !== '.' && segment !== '..')
}
