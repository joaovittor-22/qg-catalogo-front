/**
 * Lojas que mudaram de endereço: antigo → atual. Link já enviado, aba aberta e dados guardados no
 * aparelho continuam valendo. O endereço antigo fica reservado na API (`SchemaNames.RESERVADOS`).
 */
export const MOVED_STORES: ReadonlyMap<string, string> = new Map([['mercado-boranerd', 'catalogo']])

export function currentStoreSlug(slug: string): string {
  return MOVED_STORES.get(slug.toLowerCase()) ?? slug
}

/** Para onde vai a página de uma loja que mudou, com o resto do caminho e a busca; senão, nada. */
export function movedStorePath(url: string): string | undefined {
  const [, slug = '', rest = ''] = /^\/([\w-]+)((?:[/?].*)?)$/.exec(url) ?? []
  const current = currentStoreSlug(slug)
  return current === slug ? undefined : `/${current}${rest}`
}
