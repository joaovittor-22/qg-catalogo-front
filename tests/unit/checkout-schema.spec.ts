import { describe, expect, it } from 'vitest'
import { checkoutSchema, storeWhatsappError } from '../../app/features/checkout/schemas/checkout'

const base = {
  name: 'Maria Souza',
  phone: '(62) 98111-2222',
  type: 'retirada' as const,
  payment: 'pix',
}

describe('checkout: e-mail opcional para o acompanhamento', () => {
  it('aceita sem e-mail e com e-mail vazio', () => {
    expect(checkoutSchema.safeParse(base).success).toBe(true)
    expect(checkoutSchema.safeParse({ ...base, email: '' }).success).toBe(true)
  })

  it('aceita um e-mail válido e recusa um inválido com mensagem', () => {
    expect(checkoutSchema.safeParse({ ...base, email: 'maria@email.com' }).success).toBe(true)
    const invalido = checkoutSchema.safeParse({ ...base, email: 'maria@' })
    expect(invalido.success).toBe(false)
    expect(invalido.error?.issues[0]?.message).toBe('Informe um e-mail válido.')
  })
})

describe('checkout: WhatsApp da loja que recebe o pedido', () => {
  it('fica de fora do passo 1: o rascunho guarda, mas não bloqueia', () => {
    expect(checkoutSchema.safeParse({ ...base, storeWhatsapp: '' }).success).toBe(true)
  })

  it('exige DDD e número, com ou sem o +55', () => {
    expect(storeWhatsappError('+55 (62) 98888-7777')).toBeUndefined()
    expect(storeWhatsappError('(62) 3333-4444')).toBeUndefined()
    expect(storeWhatsappError('')).toBe('Informe o WhatsApp da loja para enviar o pedido.')
    expect(storeWhatsappError('+55')).toBe('Informe o WhatsApp da loja com DDD.')
    expect(storeWhatsappError('98888-7777')).toBe('Informe o WhatsApp da loja com DDD.')
  })
})
