/** Lojas que a pessoa guardou neste aparelho. Sem login: não vai para o servidor. */
export interface FavoriteStore {
  slug: string
  name: string
  logoUrl?: string
}

export const FAVORITES_KEY = 'lojas-favoritas'
export const MAX_FAVORITES = 50

export function parseFavorites(raw: string | null): FavoriteStore[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isFavorite).slice(0, MAX_FAVORITES) : []
  } catch {
    return []
  }
}

function isFavorite(value: unknown): value is FavoriteStore {
  const store = value as Partial<FavoriteStore> | null
  return (
    typeof store === 'object' &&
    store !== null &&
    typeof store.slug === 'string' &&
    /^[a-z0-9-]{3,63}$/.test(store.slug) &&
    typeof store.name === 'string' &&
    (store.logoUrl === undefined || typeof store.logoUrl === 'string')
  )
}

/** Tira a loja se já estava; senão põe no começo. */
export function toggleFavorite(list: FavoriteStore[], store: FavoriteStore): FavoriteStore[] {
  const others = list.filter((item) => item.slug !== store.slug)
  return others.length < list.length ? others : [store, ...others].slice(0, MAX_FAVORITES)
}
