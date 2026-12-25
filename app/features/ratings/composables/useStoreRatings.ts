import type { Ratings } from '../ratings'

/** Avaliações da loja, buscadas só quando a pessoa abre a lista. */
export function useStoreRatings(slug: MaybeRefOrGetter<string>) {
  const ratings = ref<Ratings>()
  const loading = ref(false)
  const failed = ref(false)
  let page = 0

  async function load(next: number) {
    if (loading.value) return
    loading.value = true
    failed.value = false
    try {
      const loaded = await $fetch<Ratings>(
        `/api/storefront/${encodeURIComponent(toValue(slug))}/ratings`,
        { query: { pagina: next } },
      )
      const before = next ? (ratings.value?.itens ?? []) : []
      const known = new Set(before.map((item) => item.id))
      ratings.value = {
        ...loaded,
        itens: [...before, ...(loaded.itens ?? []).filter((item) => !known.has(item.id))],
      }
      page = next
    } catch {
      failed.value = true
    } finally {
      loading.value = false
    }
  }

  return { ratings, loading, failed, open: () => load(0), more: () => load(page + 1) }
}
