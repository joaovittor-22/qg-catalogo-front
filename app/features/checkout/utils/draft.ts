import type { CheckoutValues } from '../schemas/checkout'

/**
 * Rascunho do checkout, para o cliente voltar do resumo e editar sem digitar
 * tudo de novo. Fica no sessionStorage: some ao fechar a aba e é apagado
 * assim que a loja confirma o pedido.
 */
const storageKey = (slug: string) => `checkout-rascunho:${slug.trim().toLowerCase()}`

export function saveCheckoutDraft(slug: string, values: CheckoutValues): void {
  if (!import.meta.client) return
  try {
    sessionStorage.setItem(storageKey(slug), JSON.stringify(values))
  } catch {
    // armazenamento cheio ou bloqueado: o rascunho é só uma conveniência
  }
}

export function readCheckoutDraft(slug: string): Partial<CheckoutValues> | undefined {
  if (!import.meta.client) return undefined
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(storageKey(slug)) ?? 'null')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Partial<CheckoutValues>)
      : undefined
  } catch {
    return undefined
  }
}

export function clearCheckoutDraft(slug: string): void {
  if (import.meta.client) sessionStorage.removeItem(storageKey(slug))
}
