/** Sem acento e em minúsculas, para comparar: "Líquido" e "liquido" ficam iguais. */
export function foldText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** A busca acha o texto sem ligar para acento nem maiúscula. */
export function matchesSearch(text: string | undefined, search: string): boolean {
  return foldText(text ?? '').includes(foldText(search.trim()))
}

/** Como a palavra soa: "xampoo" e "shampoo", "salcicha" e "salsicha" ficam iguais. */
function soundOf(word: string): string {
  return foldText(word.toLowerCase().replaceAll('ç', 'ss'))
    .replace(/[cs]h/g, 'x')
    .replace(/qu(?=[ei])|q/g, 'k')
    .replace(/s?c(?=[eiy])/g, 's')
    .replaceAll('c', 'k')
    .replace(/g(?=[eiy])/g, 'j')
    .replaceAll('h', '')
    .replaceAll('y', 'i')
    .replaceAll('z', 's')
    .replace(/i$/, 'e')
    .replace(/(.)\1+/g, '$1')
}

/** Quantas letras é preciso trocar, tirar ou pôr para uma palavra virar a outra. */
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++)
      current[j] = Math.min(
        current[j - 1]! + 1,
        previous[j]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    previous = current
  }
  return previous[b.length]!
}

/** A palavra digitada errada ainda é esta? Mesmo som, ou poucas letras de diferença. */
export function isTypoOf(typed: string, word: string): boolean {
  const [a, b] = [soundOf(typed), soundOf(word)]
  if (a === b) return true
  const limit = typed.length < 4 ? 0 : typed.length < 6 ? 1 : 2
  if (!limit || a[0] !== b[0] || Math.abs(a.length - b.length) > limit) return false
  return editDistance(a, b) <= limit
}
