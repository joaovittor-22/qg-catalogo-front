import { describe, expect, it } from 'vitest'
import { orderNumberFromInput } from '../../app/features/orders/utils/order-number'

describe('número do pedido colado ou digitado no painel', () => {
  it('aceita digitado, com #, em minúsculas ou ditado em dois grupos', () => {
    expect(orderNumberFromInput(' k7m2p9 ')).toBe('K7M2P9')
    expect(orderNumberFromInput('#K7M2P9')).toBe('K7M2P9')
    expect(orderNumberFromInput('K7M 2P9')).toBe('K7M2P9')
    expect(orderNumberFromInput('k7m-2p9')).toBe('K7M2P9')
  })

  it('aceita o que vem da mensagem do WhatsApp (RF-C11)', () => {
    expect(orderNumberFromInput('```K7M2P9```')).toBe('K7M2P9')
    expect(orderNumberFromInput('*#K7M2P9*')).toBe('K7M2P9')
    expect(orderNumberFromInput('Numero do pedido: ```K7M2P9```')).toBe('K7M2P9')
  })

  it('aceita o link do pedido inteiro', () => {
    expect(orderNumberFromInput('https://web.com/loja/pedido/K7M2P9?t=abc')).toBe('K7M2P9')
    expect(orderNumberFromInput('https://web.com/p/K7M2P9/')).toBe('K7M2P9')
  })
})
