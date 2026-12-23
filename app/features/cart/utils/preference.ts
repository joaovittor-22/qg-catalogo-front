/**
 * O que o cliente escolheu para o item em falta, em palavras. Sem troca, o cliente lê
 * "retirar da lista" e quem confere o pedido lê que o item não entra no total.
 */
export function describePreference(
  preference?: string,
  substituteName?: string,
  removed = 'o item não é incluído no total',
): string {
  if (preference === 'similar') return 'produto similar, de qualquer marca'
  if (preference === 'substituir' && substituteName) return `substituir por ${substituteName}`
  return removed
}
