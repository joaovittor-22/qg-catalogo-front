/** DDI do Brasil: o padrao do projeto, aplicado quando o numero nao traz outro. */
export const DDI_BRASIL = '55'

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/**
 * Formata a partir do DDI: +55 (62) 98888-7777
 *
 * Sem DDI no que foi digitado, assume o Brasil — e o publico do cardapio.
 * O usuario pode digitar com ou sem o 55 na frente; o resultado e o mesmo.
 */
export function formatPhone(value: string): string {
  const digits = onlyDigits(value)
  if (!digits) return ''

  const nacional = semDdi(digits).slice(0, 11)
  if (!nacional) return `+${DDI_BRASIL}`

  if (nacional.length <= 2) return `+${DDI_BRASIL} (${nacional}`
  const ddd = nacional.slice(0, 2)
  const resto = nacional.slice(2)
  if (!resto) return `+${DDI_BRASIL} (${ddd})`

  // Celular tem 9 digitos apos o DDD; fixo tem 8.
  const corte = resto.length > 8 ? 5 : 4
  if (resto.length <= corte) return `+${DDI_BRASIL} (${ddd}) ${resto}`
  return `+${DDI_BRASIL} (${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`
}

/**
 * Numero pronto para o wa.me: so digitos, sempre com o DDI na frente.
 * Sem isso, um telefone salvo como "62988887777" gera link invalido.
 */
export function phoneToE164Digits(value: string): string {
  const nacional = semDdi(onlyDigits(value)).slice(0, 11)
  return nacional ? DDI_BRASIL + nacional : ''
}

/**
 * Separa o DDI do numero nacional.
 *
 * O campo ja mostra "+55", entao o texto reentra aqui com esse prefixo a
 * cada tecla. Quando ele vem no inicio, e o nosso proprio prefixo e sai;
 * contar digitos para decidir falhava no meio da digitacao, quando o
 * total ainda nao distingue DDI de DDD.
 */
function semDdi(digits: string): string {
  if (!digits.startsWith(DDI_BRASIL)) return digits

  const resto = digits.slice(DDI_BRASIL.length)
  // "55" sozinho e o prefixo recem-digitado, sem numero ainda.
  if (!resto) return ''
  // Com 11 digitos depois do DDI, o numero nacional ja esta completo.
  if (resto.length <= 11) return resto
  // Acima disso o excesso e descartado pelo slice de quem chama.
  return resto
}
