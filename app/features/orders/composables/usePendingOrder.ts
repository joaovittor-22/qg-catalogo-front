/**
 * Pedido criado neste aparelho e ainda não confirmado pela loja. Enquanto ele
 * existir, voltar ao checkout edita o mesmo pedido em vez de criar outro, e a
 * sacola é mantida para o cliente poder acrescentar itens.
 */
export interface PendingOrder {
  numero: string
  token: string
}

const storageKey = (slug: string) => `pedido-pendente:${slug.trim().toLowerCase()}`

function isPendingOrder(value: unknown): value is PendingOrder {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<PendingOrder>
  return typeof candidate.numero === 'string' && typeof candidate.token === 'string'
}

export function usePendingOrder(slug: string) {
  function read(): PendingOrder | undefined {
    if (!import.meta.client) return undefined
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(slug)) ?? 'null')
      return isPendingOrder(parsed) ? parsed : undefined
    } catch {
      return undefined
    }
  }

  function save(order: PendingOrder) {
    if (import.meta.client) localStorage.setItem(storageKey(slug), JSON.stringify(order))
  }

  function clear() {
    if (import.meta.client) localStorage.removeItem(storageKey(slug))
  }

  /** Verdadeiro quando `numero` é o pedido pendente deste aparelho. */
  function matches(numero?: string) {
    return Boolean(numero && read()?.numero.toUpperCase() === numero.toUpperCase())
  }

  return { read, save, clear, matches }
}
