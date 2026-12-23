import type { Substitute } from '../../storefront/types'
import { formatCurrency } from '~/utils/currency'
import { foldText } from '~/utils/search'

/** Mostrados sem digitar nada: os mais parecidos com o item. */
export const SUGGESTED_LIMIT = 6
/** Mostrados na busca; acima disso é melhor digitar mais. */
export const SEARCH_LIMIT = 30

/** Só o que diz qual é o produto: sem "de", "com", peso nem quantidade. */
function words(text: string): string[] {
  return foldText(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 2 && !/^\d/.test(word))
}

/** Quanto o nome se parece com o do item; o começo do nome (o tipo do produto) pesa mais. */
function similarity(name: string, itemWords: string[]): number {
  const found = new Set(words(name))
  return itemWords.reduce(
    (score, word, position) =>
      found.has(word) ? score + 1 + 2 * (itemWords.length - position) : score,
    0,
  )
}

/**
 * Substitutos para mostrar: com texto, os que têm todas as palavras digitadas; sem texto, os mais
 * parecidos. Nos dois casos, os mais parecidos com o item vêm primeiro.
 */
export function findSubstitutes(options: Substitute[], itemName: string, search: string) {
  const terms = foldText(search).split(/\s+/).filter(Boolean)
  const itemWords = words(itemName)
  const matches = options
    .filter((option) => {
      const name = foldText(option.nome ?? '')
      return terms.every((term) => name.includes(term))
    })
    .map((option) => ({ option, score: similarity(option.nome ?? '', itemWords) }))
    .sort((a, b) => b.score - a.score)
  const limit = terms.length ? SEARCH_LIMIT : SUGGESTED_LIMIT
  return { items: matches.slice(0, limit).map((match) => match.option), total: matches.length }
}

/** Diferença de preço em palavras, para quem escolhe. */
export function describeDifference(difference?: number): string {
  if (!difference) return 'mesmo valor'
  const value = formatCurrency(Math.abs(difference))
  return difference > 0 ? `${value} a mais` : `${value} a menos`
}
