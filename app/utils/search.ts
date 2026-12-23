/** Sem acento e em minúsculas, para comparar: "Líquido" e "liquido" ficam iguais. */
export function foldText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** A busca acha o texto sem ligar para acento nem maiúscula. */
export function matchesSearch(text: string | undefined, search: string): boolean {
  return foldText(text ?? '').includes(foldText(search.trim()))
}
