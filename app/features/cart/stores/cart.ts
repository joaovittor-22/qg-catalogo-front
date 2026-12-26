import { defineStore } from 'pinia'
import type { CartDraft, CartLine, JoinMode, MissingPreference } from '../types'
import { reportUsage } from '../../usage/usage'
import { isFractional } from '../../products/utils/measure'
import { cartStorageKey, cartTotal, createLineId } from '../utils/cart'

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false
  const line = value as Partial<CartLine>
  return (
    typeof line.lineId === 'string' &&
    typeof line.productId === 'number' &&
    typeof line.quantity === 'number'
  )
}

export const useCartStore = defineStore('cart', () => {
  const storeSlug = ref('')
  const lines = ref<CartLine[]>([])
  const hydrated = ref(false)
  // 1,5 kg de banana é um item, não três.
  const itemCount = computed(() =>
    lines.value.reduce(
      (total, line) => total + (isFractional(line.measure) ? 1 : line.quantity),
      0,
    ),
  )
  const subtotal = computed(() => cartTotal(lines.value))

  function persist() {
    if (!import.meta.client || !storeSlug.value) return
    localStorage.setItem(cartStorageKey(storeSlug.value), JSON.stringify(lines.value))
  }

  function setTenant(slug: string) {
    const normalized = slug.trim().toLowerCase()
    if (storeSlug.value === normalized && hydrated.value) return
    storeSlug.value = normalized
    lines.value = []
    if (import.meta.client) {
      try {
        const parsed: unknown = JSON.parse(localStorage.getItem(cartStorageKey(normalized)) ?? '[]')
        lines.value = Array.isArray(parsed) ? parsed.filter(isCartLine) : []
      } catch {
        lines.value = []
      }
    }
    hydrated.value = true
  }

  function clearSubstitute(line: CartLine, preference: MissingPreference) {
    line.missingPreference = preference
    line.substituteProductId = undefined
    line.substituteName = undefined
  }

  function merge(draft: CartDraft) {
    const lineId = createLineId(draft)
    const existing = lines.value.find((line) => line.lineId === lineId)
    if (existing) {
      // A loja mudou o jeito de vender: a quantidade antiga contava outra coisa.
      const sameMeasure =
        existing.measure?.unit === draft.measure?.unit &&
        existing.measure?.step === draft.measure?.step
      existing.quantity = (sameMeasure ? existing.quantity : 0) + draft.quantity
      existing.measure = draft.measure
      existing.refundOnly = draft.refundOnly
      if (draft.refundOnly) clearSubstitute(existing, 'reembolsar')
    } else lines.value.push({ ...draft, lineId })
    // As outras linhas do produto (com adicional, com observação) seguem o preço de agora.
    for (const line of lines.value) {
      if (line.productId !== draft.productId) continue
      line.unitPrice = draft.unitPrice
      line.wholesale = draft.wholesale
    }
  }

  function addItem(draft: CartDraft) {
    merge(draft)
    persist()
    reportUsage(storeSlug.value, { evento: 'CARRINHO', produtoIds: [draft.productId] })
  }

  /** Uma lista inteira de uma vez: grava só no fim. */
  function addItems(drafts: CartDraft[], mode: JoinMode = 'adicionar') {
    if (mode === 'substituir') lines.value = []
    drafts.forEach(merge)
    persist()
    // A API aceita até 100 produtos por aviso.
    const produtoIds = drafts.slice(0, 100).map((draft) => draft.productId)
    if (produtoIds.length) reportUsage(storeSlug.value, { evento: 'CARRINHO', produtoIds })
  }

  function setQuantity(lineId: string, quantity: number) {
    const line = lines.value.find((item) => item.lineId === lineId)
    if (!line) return
    if (quantity <= 0) lines.value = lines.value.filter((item) => item.lineId !== lineId)
    else line.quantity = Math.floor(quantity)
    persist()
  }

  function setPreference(
    lineId: string,
    preference: MissingPreference,
    substitute?: { id: number; name: string },
  ) {
    const line = lines.value.find((item) => item.lineId === lineId)
    if (!line || (line.refundOnly && preference !== 'reembolsar')) return
    line.missingPreference = preference
    line.substituteProductId = preference === 'substituir' ? substitute?.id : undefined
    line.substituteName = preference === 'substituir' ? substitute?.name : undefined
    persist()
  }

  function setAllPreferences(preference: MissingPreference) {
    for (const line of lines.value) {
      if (line.refundOnly) clearSubstitute(line, 'reembolsar')
      else if (preference === 'substituir') line.missingPreference = preference
      else clearSubstitute(line, preference)
    }
    persist()
  }

  function removeItem(lineId: string) {
    lines.value = lines.value.filter((line) => line.lineId !== lineId)
    persist()
  }
  function clear() {
    lines.value = []
    persist()
  }

  return {
    storeSlug,
    lines,
    hydrated,
    itemCount,
    subtotal,
    setTenant,
    addItem,
    addItems,
    setQuantity,
    setPreference,
    setAllPreferences,
    removeItem,
    clear,
  }
})
