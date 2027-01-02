import type { CartLine } from '~/features/cart/types'
import { describePreference } from '~/features/cart/utils/preference'
import { paymentLabel } from '~/features/orders/utils/status'
import { describeItem } from '~/features/products/utils/measure'
import { BRAND } from '~/utils/brand'
import { formatCurrency } from '~/utils/currency'
import { formatPhone } from '~/utils/phone'
import type { CheckoutValues } from '../schemas/checkout'

interface OrderText {
  values: CheckoutValues
  lines: CartLine[]
  siteUrl: string
}

/**
 * O pedido de quem só copia: a mesma lista que a API manda ao WhatsApp, sem número nem link de
 * acompanhamento, porque nada é salvo. Sem preços nem nome da loja: na pública, os preços são só
 * uma estimativa e quem recebe é outra loja.
 */
export function orderText({ values, lines, siteUrl }: OrderText): string {
  const delivery = values.type === 'entrega'
  const change =
    values.payment === 'dinheiro' && Number(values.changeFor)
      ? ` (troco para ${formatCurrency(Number(values.changeFor)).replace(/\s/g, ' ')})`
      : ''
  return [
    '*Pedido*',
    field('Cliente', values.name),
    field('Telefone', formatPhone(values.phone)),
    field('E-mail', values.email),
    field('Tipo', delivery ? 'Entrega' : 'Retirada'),
    '',
    '*Itens*',
    ...lines.flatMap(describeLine),
    '',
    field('Pagamento', paymentLabel(values.payment) + change),
    delivery && field('Endereço', describeAddress(values)),
    field('Observações', values.orderNote),
    '',
    // A citação (">") é o formato mais discreto do WhatsApp, que não tem letra menor.
    `> Conheça o ${BRAND} e simplifique seus pedidos: ${siteUrl}`,
  ]
    .filter((line) => typeof line === 'string')
    .join('\n')
}

function field(label: string, value?: string): string | undefined {
  return value?.trim() ? `${label}: ${value.trim()}` : undefined
}

function describeLine(line: CartLine): string[] {
  return [
    `• ${describeItem(line.quantity, line.name, line.measure)}`,
    ...line.additions.map((addition) => `   + ${addition.name}`),
    ...(line.note.trim() ? [`   Obs: ${line.note.trim()}`] : []),
    `   Se faltar: ${describePreference(line.missingPreference, line.substituteName, 'retirar da lista')}`,
  ]
}

/** Como a API escreve: "Rua 1, 10 - Casa 2, Centro, Goiânia/GO - CEP 74000-000 (ref.: praça)". */
function describeAddress(values: CheckoutValues): string {
  const text = (value?: string) => value?.trim() ?? ''
  const after = (prefix: string, value?: string, suffix = '') =>
    text(value) ? `${prefix}${text(value)}${suffix}` : ''
  return [
    text(values.street),
    after(', ', values.number),
    after(' - ', values.complement),
    after(', ', values.district),
    after(', ', values.city),
    after('/', values.state?.toUpperCase()),
    after(' - CEP ', values.cep),
    after(' (ref.: ', values.reference, ')'),
  ].join('')
}
