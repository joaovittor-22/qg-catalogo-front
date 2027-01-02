import { foldText } from '../../utils/search'
import type { Product } from '../storefront/types'

/**
 * Os produtos que a pessoa abriu ou pôs no carrinho numa loja, guardados num cookie deste aparelho:
 * só os códigos, em base 36 e separados por ponto, do mais recente para o mais antigo.
 */
export const MAX_VIEWED = 100
const MAX_SUGGESTIONS = 6

export function parseViewed(text: string | null | undefined): number[] {
  const ids = (text ?? '')
    .split('.')
    .filter((part) => /^[0-9a-z]{1,8}$/.test(part))
    .map((part) => parseInt(part, 36))
    .filter((id) => id > 0)
  return [...new Set(ids)].slice(0, MAX_VIEWED)
}

export function withViewed(text: string | null | undefined, id: number): string {
  return [id, ...parseViewed(text).filter((other) => other !== id)]
    .slice(0, MAX_VIEWED)
    .map((item) => item.toString(36))
    .join('.')
}

/** Os que têm no nome tudo o que foi digitado, mesmo pela metade, sem ligar para acento. */
export function suggestViewed(products: Product[], typed: string): Product[] {
  const words = foldText(typed).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return products
    .filter(({ nome }) => {
      const name = foldText(nome ?? '')
      return words.every((word) => name.includes(word))
    })
    .slice(0, MAX_SUGGESTIONS)
}
