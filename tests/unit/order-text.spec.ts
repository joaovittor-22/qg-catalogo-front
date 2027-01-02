import { describe, expect, it } from 'vitest'
import type { CartLine } from '../../app/features/cart/types'
import type { CheckoutValues } from '../../app/features/checkout/schemas/checkout'
import { orderText } from '../../app/features/checkout/utils/order-text'

const line = (extra: Partial<CartLine>): CartLine => ({
  lineId: '1',
  productId: 1,
  name: 'Arroz 5kg',
  unitPrice: 25,
  quantity: 2,
  additions: [],
  note: '',
  missingPreference: 'reembolsar',
  ...extra,
})
const values: CheckoutValues = {
  name: ' Ana Lima ',
  phone: '62988887777',
  email: '',
  type: 'entrega',
  payment: 'dinheiro',
  changeFor: 50,
  cep: '74000-000',
  street: 'Rua 1',
  number: '10',
  complement: 'Casa 2',
  district: 'Centro',
  city: 'Goiânia',
  state: 'go',
  reference: 'perto da praça',
  orderNote: 'Sem sacola',
}
const siteUrl = 'https://exemplo.com.br'

describe('texto do pedido copiado', () => {
  it('leva os dados, os produtos e o convite, sem preço, número nem nome da loja', () => {
    const lines = [
      line({}),
      line({
        name: 'Banana Prata',
        measure: { unit: 'KG', step: 500 },
        quantity: 3,
        note: 'bem madura',
        missingPreference: 'similar',
      }),
      line({
        name: 'Café',
        quantity: 1,
        additions: [{ name: 'Moído na hora', price: 2 }],
        missingPreference: 'substituir',
        substituteName: 'Café forte',
      }),
    ]
    expect(orderText({ values, lines, siteUrl })).toBe(
      `*Pedido*
Cliente: Ana Lima
Telefone: +55 (62) 98888-7777
Tipo: Entrega

*Itens*
• 2× Arroz 5kg
   Se faltar: retirar da lista
• 1,5 kg de Banana Prata
   Obs: bem madura
   Se faltar: produto similar, de qualquer marca
• 1× Café
   + Moído na hora
   Se faltar: substituir por Café forte

Pagamento: Dinheiro (troco para R$ 50,00)
Endereço: Rua 1, 10 - Casa 2, Centro, Goiânia/GO - CEP 74000-000 (ref.: perto da praça)
Observações: Sem sacola

> Conheça o Pediu Mercado e simplifique seus pedidos: https://exemplo.com.br`,
    )
  })

  it('na retirada não leva endereço, e o que ficou em branco não vira linha', () => {
    const text = orderText({
      values: { ...values, type: 'retirada', payment: 'pix', orderNote: ' ', email: 'ana@x.com' },
      lines: [line({})],
      siteUrl,
    })
    expect(text).toContain('E-mail: ana@x.com\nTipo: Retirada\n')
    expect(text).toContain('Pagamento: Pix\n\n> Conheça')
    expect(text).not.toMatch(/Loja:|Endereço|Observações|troco|R\$/)
  })

  it('endereço só com o obrigatório não deixa sobra de pontuação', () => {
    const text = orderText({
      values: { ...values, cep: '', complement: undefined, reference: '', changeFor: '' },
      lines: [line({})],
      siteUrl,
    })
    expect(text).toContain('Pagamento: Dinheiro\nEndereço: Rua 1, 10, Centro, Goiânia/GO\n')
  })

  it('escreve o voucher por extenso', () => {
    const text = orderText({
      values: { ...values, payment: 'voucher' },
      lines: [line({})],
      siteUrl,
    })
    expect(text).toContain('Pagamento: Voucher (Cartão alimentação)')
  })
})
