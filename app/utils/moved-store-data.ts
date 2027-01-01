import { FAVORITES_KEY } from '~/features/favorites/favorites'

/**
 * Passa para o endereço atual o que o aparelho guardou da loja no antigo: sacola, listas, endereços,
 * favorita. Verdadeiro quando havia algo. O que já existe no endereço atual não é trocado.
 */
export function moveStoreData(storage: Storage, from: string, to: string): boolean {
  const suffix = `:${from}`
  const keys = Object.keys(storage).filter((key) => key.endsWith(suffix))
  for (const key of keys) {
    const target = key.slice(0, -from.length) + to
    const value = storage.getItem(key)
    if (value !== null && storage.getItem(target) === null) storage.setItem(target, value)
    storage.removeItem(key)
  }
  const favorites = storage.getItem(FAVORITES_KEY)
  if (!favorites?.includes(`"${from}"`)) return keys.length > 0
  storage.setItem(FAVORITES_KEY, favorites.replaceAll(`"${from}"`, `"${to}"`))
  return true
}
