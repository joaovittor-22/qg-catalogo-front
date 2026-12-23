/** O que o cliente escolheu para o item em falta, em palavras. */
export function describePreference(preference?: string, substituteName?: string): string {
  if (preference === 'similar') return 'produto similar, de qualquer marca'
  if (preference === 'substituir' && substituteName) return `substituir por ${substituteName}`
  return 'reembolsar'
}
