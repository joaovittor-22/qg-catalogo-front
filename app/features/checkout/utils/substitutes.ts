import type { Substitute } from '../../storefront/types'
import { formatCurrency } from '~/utils/currency'
import { foldText, isTypoOf } from '~/utils/search'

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
 * O quanto a busca descreve o produto: vale mais a palavra inteira e no começo do nome ("leite"
 * é o leite, não o biscoito de leite). Zero quando falta alguma palavra.
 */
function relevance(
  name: string,
  terms: string[],
  matches: (word: string, term: string) => boolean,
) {
  const nameWords = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  let score = 0
  for (const term of terms) {
    const position = nameWords.findIndex((word) => matches(word, term))
    if (position < 0) return 0
    score += 1 / (position + 1) + (nameWords[position] === term ? 0.5 : 0)
  }
  return score
}

/**
 * Substitutos para mostrar: com texto, os que têm todas as palavras digitadas, do mais para o menos
 * relevante; se nenhum tem, os que têm palavras parecidas (`approximate`). Sem texto, os mais
 * parecidos com o item, que também desempatam a busca.
 */
export function findSubstitutes(options: Substitute[], itemName: string, search: string) {
  const terms = foldText(search)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
  const itemWords = words(itemName)
  const rank = (matches: (word: string, term: string) => boolean) =>
    options
      .map((option) => ({
        option,
        relevance: terms.length ? relevance(foldText(option.nome ?? ''), terms, matches) : 1,
        similarity: similarity(option.nome ?? '', itemWords),
      }))
      .filter((match) => match.relevance > 0)
      .sort((a, b) => b.relevance - a.relevance || b.similarity - a.similarity)

  const exact = rank((word, term) => word.includes(term))
  const approximate = !exact.length
  const found = approximate
    ? rank((word, term) => word.startsWith(term) || isTypoOf(term, word))
    : exact
  const limit = terms.length ? SEARCH_LIMIT : SUGGESTED_LIMIT
  return {
    items: found.slice(0, limit).map((match) => match.option),
    total: found.length,
    approximate: approximate && found.length > 0,
  }
}

/** Diferença de preço em palavras, para quem escolhe. */
export function describeDifference(difference?: number): string {
  if (!difference) return 'mesmo valor'
  const value = formatCurrency(Math.abs(difference))
  return difference > 0 ? `${value} a mais` : `${value} a menos`
}
