import { defineStore } from 'pinia'
import type { HistoryOrder } from '../../../../shared/order-history'
import type { CartLine } from '../../cart/types'
import {
  knownProducts,
  orderAsList,
  parseSavedLists,
  savedListsKey,
  withSavedList,
  type SavedList,
} from '../saved-lists'

/**
 * Sem login do cliente: as listas com nome ficam no armazenamento do aparelho; os pedidos feitos,
 * num cookie que só o servidor lê e que chega aqui por `loadOrders`.
 */
export const useSavedListsStore = defineStore('saved-lists', () => {
  const storeSlug = ref('')
  const named = ref<SavedList[]>([])
  const orders = ref<SavedList[]>([])
  const hydrated = ref(false)
  const lists = computed(() => [...named.value, ...orders.value])
  const known = computed(() => knownProducts(lists.value))

  /** Relê sempre: outra aba pode ter salvado, ou um pedido acabou de ser feito. */
  async function setTenant(slug: string) {
    if (!import.meta.client) return
    const next = slug.trim().toLowerCase()
    if (next !== storeSlug.value) orders.value = []
    storeSlug.value = next
    named.value = parseSavedLists(localStorage.getItem(savedListsKey(next)))
    try {
      const history = await $fetch<HistoryOrder[]>(ordersUrl(slug))
      if (storeSlug.value === next) orders.value = history.map(orderAsList)
    } catch {
      // Sem o histórico, as listas com nome continuam valendo.
    }
    hydrated.value = true
  }

  function store(next: SavedList[]): boolean {
    try {
      localStorage.setItem(savedListsKey(storeSlug.value), JSON.stringify(next))
    } catch {
      return false // aparelho sem espaço
    }
    named.value = next
    return true
  }

  function save(name: string, lines: CartLine[]): 'saved' | 'full' | 'failed' {
    const next = withSavedList(named.value, name, lines, new Date())
    if (!next) return 'full'
    return store(next) ? 'saved' : 'failed'
  }

  /** `slug` como está no endereço: o caminho do cookie diferencia maiúsculas. */
  async function remove(slug: string, list: SavedList) {
    if (list.source === 'manual') {
      store(named.value.filter((item) => item.id !== list.id))
      return
    }
    const number = list.id.replace('pedido-', '')
    await $fetch(`${ordersUrl(slug)}/${encodeURIComponent(number)}/historico`, {
      method: 'DELETE',
    })
    orders.value = orders.value.filter((item) => item.id !== list.id)
  }

  return { named, lists, hydrated, known, setTenant, save, remove }
})

function ordersUrl(slug: string): string {
  return `/api/storefront/${encodeURIComponent(slug)}/orders`
}
