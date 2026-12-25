/** `p`: cards, carrinho, ícones e listas (320 px). `m`: tela do produto e banners (até 1280 px). */
export type PhotoSize = 'p' | 'm'

const PATH = /^\/imagens\/(?![pm]\/)[^?#]+\.(?:webp|jpe?g|png)$/i

/**
 * Troca a foto original pela versão menor, servida pelo próprio site (o navegador não abre conexão
 * com outro endereço). Vale para as imagens guardadas em `origin`, a API; foto hospedada em outro
 * lugar continua como está. Sem `origin` (desenvolvimento), nada muda.
 */
export function photoVariant(
  url: string | undefined,
  size: PhotoSize,
  origin: string,
): string | undefined {
  if (!url || !origin) return url
  const path = url.startsWith(`${origin}/`) ? url.slice(origin.length) : url
  return PATH.test(path) ? `/imagens/${size}/${path.slice('/imagens/'.length)}.webp` : url
}
