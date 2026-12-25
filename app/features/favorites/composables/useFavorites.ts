import { FAVORITES_KEY, parseFavorites, toggleFavorite, type FavoriteStore } from '../favorites'

export function useFavorites() {
  const stores = ref<FavoriteStore[]>([])
  const loaded = ref(false)

  function load() {
    try {
      stores.value = parseFavorites(localStorage.getItem(FAVORITES_KEY))
    } catch {
      stores.value = [] // navegador sem armazenamento
    }
    loaded.value = true
  }
  onMounted(load)

  /** Verdadeiro se deu para gravar no aparelho. */
  function toggle(store: FavoriteStore): boolean {
    load() // outra aba pode ter mudado
    const next = toggleFavorite(stores.value, store)
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
    } catch {
      return false
    }
    stores.value = next
    return true
  }

  return { stores, loaded, toggle }
}
